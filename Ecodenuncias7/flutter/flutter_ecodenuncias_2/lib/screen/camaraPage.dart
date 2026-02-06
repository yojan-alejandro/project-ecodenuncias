import 'dart:io';
import 'package:flutter/material.dart';
import 'package:camera/camera.dart';
import 'package:path/path.dart' as path;
import 'package:path_provider/path_provider.dart';
import 'package:permission_handler/permission_handler.dart';

class CamaraPage extends StatefulWidget {
  const CamaraPage({super.key});

  @override
  State<CamaraPage> createState() => _CamaraPageState();
}

class _CamaraPageState extends State<CamaraPage> {
  CameraController? _controller;
  List<CameraDescription>? _camaras;
  bool _grabando = false;
  bool _inicializando = true;

  @override
  void initState() {
    super.initState();
    _inicializarCamara();
  }

  // =============================
  // Inicializa la cámara con permisos
  // =============================
  Future<void> _inicializarCamara() async {
    try {
      // Solicitar permisos
      await Permission.camera.request();
      await Permission.microphone.request();

      if (await Permission.camera.isDenied ||
          await Permission.microphone.isDenied) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("❌ Se requieren permisos de cámara y micrófono")),
        );
        return;
      }

      // Obtener cámaras disponibles
      _camaras = await availableCameras();

      if (_camaras == null || _camaras!.isEmpty) {
        throw Exception("No se encontraron cámaras en el dispositivo");
      }

      // Inicializar la cámara trasera
      _controller = CameraController(_camaras!.first, ResolutionPreset.high);

      await _controller!.initialize();

      if (mounted) {
        setState(() => _inicializando = false);
      }
    } catch (e) {
      debugPrint("❌ Error al inicializar cámara: $e");
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text("Error al inicializar la cámara: $e")),
        );
      }
    }
  }

  // =============================
  // Genera ruta temporal con extensión segura
  // =============================
  Future<String> _rutaTemporal(String extension) async {
    final dir = await getTemporaryDirectory();
    return path.join(
      dir.path,
      "captura_${DateTime.now().millisecondsSinceEpoch}.$extension",
    );
  }

  // =============================
  // Tomar foto
  // =============================
  Future<void> _tomarFoto() async {
    try {
      if (!(_controller?.value.isInitialized ?? false)) return;

      final archivo = await _controller!.takePicture();
      final ruta = await _rutaTemporal("jpg");
      await archivo.saveTo(ruta);

      if (!mounted) return;
      Navigator.pop(context, File(ruta));
    } catch (e) {
      debugPrint("❌ Error al tomar foto: $e");
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Error al tomar foto: $e")),
      );
    }
  }

  // =============================
  // Grabar o detener video (renombra a .mp4)
  // =============================
  Future<void> _grabarVideo() async {
    try {
      if (_controller == null || !_controller!.value.isInitialized) return;

      if (_grabando) {
        // 🔴 Detener grabación
        final archivo = await _controller!.stopVideoRecording();
        setState(() => _grabando = false);

        // 📦 Ruta temporal nueva con .mp4
        final rutaDestino = await _rutaTemporal("mp4");

        // 📁 Verificar si el archivo existe y renombrar
        final videoOriginal = File(archivo.path);
        File videoFinal;

        if (await videoOriginal.exists()) {
          if (path.extension(videoOriginal.path).toLowerCase() != '.mp4') {
            videoFinal = await videoOriginal.rename(rutaDestino);
            debugPrint("✅ Video renombrado a .mp4 en: ${videoFinal.path}");
          } else {
            videoFinal = videoOriginal;
          }
        } else {
          throw Exception("El archivo de video no existe tras grabar");
        }

        if (!mounted) return;
        Navigator.pop(context, videoFinal);
      } else {
        // 🔵 Iniciar grabación
        await _controller!.startVideoRecording();
        setState(() => _grabando = true);
      }
    } catch (e) {
      debugPrint("❌ Error al grabar video: $e");
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Error al grabar video: $e")),
      );
      setState(() => _grabando = false);
    }
  }

  @override
  void dispose() {
    _controller?.dispose();
    super.dispose();
  }

  // =============================
  // UI
  // =============================
  @override
  Widget build(BuildContext context) {
    if (_inicializando || _controller == null || !_controller!.value.isInitialized) {
      return const Scaffold(
        backgroundColor: Colors.black,
        body: Center(
          child: CircularProgressIndicator(color: Colors.white),
        ),
      );
    }

    return Scaffold(
      backgroundColor: Colors.black,
      body: Stack(
        children: [
          CameraPreview(_controller!),
          Positioned(
            bottom: 40,
            left: 0,
            right: 0,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                FloatingActionButton(
                  heroTag: "foto",
                  backgroundColor: Colors.green,
                  onPressed: _tomarFoto,
                  child: const Icon(Icons.camera_alt),
                ),
                FloatingActionButton(
                  heroTag: "video",
                  backgroundColor: _grabando ? Colors.red : Colors.blue,
                  onPressed: _grabarVideo,
                  child: Icon(_grabando ? Icons.stop : Icons.videocam),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
