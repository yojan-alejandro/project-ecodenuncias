import 'dart:io';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:geolocator/geolocator.dart';
import 'package:intl/intl.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_ecodenuncias_2/screen/confirmacion.dart';
import 'package:flutter_ecodenuncias_2/screen/camaraPage.dart';

class CrearDenuncia extends StatefulWidget {
  final String? tipoInicial;
  final String correoUsuario;
  final String nombreUsuario;
  
  const CrearDenuncia({super.key, this.tipoInicial, required this.correoUsuario, required this.nombreUsuario});


  @override
  State<CrearDenuncia> createState() => _CrearDenunciaState();
}

class _CrearDenunciaState extends State<CrearDenuncia> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _descripcionCtrl = TextEditingController();

  // 🔹 Cambia esta IP por la de tu servidor Django
  final String backendBase = "http://10.197.123.26:8000/api";
  
  List<dynamic> _municipios = [];
  List<dynamic> _tiposDenuncia = [];
  String? _municipioSeleccionado;
  String? _tipoSeleccionado;
  File? _archivo;
  double? latitud;
  double? longitud;
  bool _cargando = false;
  late String fechaActual;
  String? _telefonoAnonimo;
  late String? _correoUsuario;
  late String? _nombreUsuario;
  
  @override
  void initState() {
    super.initState();
    _inicializarDatos();
     _tipoSeleccionado = widget.tipoInicial;  
    print("📧 Correo recibido en CrearDenuncia: ${widget.correoUsuario}");
    print("👤 Nombre recibido: ${widget.nombreUsuario}");
  }

  // ======================================================
  // 🧭 Inicialización general
  // ======================================================
  Future<void> _inicializarDatos() async {
    _obtenerFechaActual();
    await _obtenerTelefonoInvitado();
    await _cargarDatosIniciales();
    Future.delayed(const Duration(milliseconds: 600), _abrirCamara);
  }

  void _obtenerFechaActual() {
    fechaActual = DateFormat('yyyy-MM-dd').format(DateTime.now());
  }

  Future<void> _obtenerTelefonoInvitado() async {
    final prefs = await SharedPreferences.getInstance();
    setState(() {
      _telefonoAnonimo = prefs.getString('celular_invitado');
    });
    debugPrint("📱 Teléfono del invitado: $_telefonoAnonimo");
  }

  Future<void> _cargarDatosIniciales() async {
    try {
      final resp = await http.get(Uri.parse('$backendBase/crear_denuncia/'));
      if (resp.statusCode == 200) {
        final data = jsonDecode(resp.body);
        setState(() {
          _municipios = data['municipios'] ?? [];
          _tiposDenuncia = data['denuncias'] ?? [];
        });
      } else {
        throw Exception("Error ${resp.statusCode}");
      }
    } catch (e) {
      debugPrint("❌ Error al cargar datos iniciales: $e");
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Error al cargar datos iniciales")),
      );
    }
  }

  // ======================================================
  // 📸 Captura y ubicación
  // ======================================================
  Future<void> _abrirCamara() async {
    final archivo = await Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => const CamaraPage()),
    );

    if (archivo != null) {
      setState(() => _archivo = archivo);
      await _obtenerUbicacionYDetectarMunicipio();
    }
  }

  Future<void> _obtenerUbicacionYDetectarMunicipio() async {
    try {
      bool servicioHabilitado = await Geolocator.isLocationServiceEnabled();
      if (!servicioHabilitado) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("⚠️ Activa el GPS para continuar")),
        );
        await Geolocator.openLocationSettings();
        return;
      }

      LocationPermission permiso = await Geolocator.requestPermission();
      if (permiso == LocationPermission.denied ||
          permiso == LocationPermission.deniedForever) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("❌ Permiso de ubicación denegado")),
        );
        return;
      }

      Position pos = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );

      setState(() {
        latitud = pos.latitude;
        longitud = pos.longitude;
      });

      await _detectarMunicipio(latitud!, longitud!);
    } catch (e) {
      debugPrint("❌ Error al obtener ubicación: $e");
    }
  }

  Future<void> _detectarMunicipio(double lat, double lon) async {
    try {
      final url = Uri.parse(
          'https://nominatim.openstreetmap.org/reverse?format=json&lat=$lat&lon=$lon&zoom=10&addressdetails=1');

      final resp = await http.get(url, headers: {
        'User-Agent': 'FlutterAppDenuncias/1.0 (contacto@app.com)'
      });

      if (resp.statusCode == 200) {
        final data = jsonDecode(resp.body);
        final municipioTexto = data['address']?['city'] ??
            data['address']?['town'] ??
            data['address']?['village'] ??
            data['address']?['county'] ??
            '';

        final municipioNormalizado = _normalizarTexto(municipioTexto);

        for (var m in _municipios) {
          final nombreNormalizado =
              _normalizarTexto(m['nombre_municipio'].toString());

          if (municipioNormalizado.contains(nombreNormalizado) ||
              nombreNormalizado.contains(municipioNormalizado)) {
            setState(() => _municipioSeleccionado = m['id'].toString());
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(
                    "✅ Municipio detectado: ${m['nombre_municipio']}"),
              ),
            );
            return;
          }
        }

        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text("⚠️ Municipio no reconocido ($municipioTexto)")),
        );
      }
    } catch (e) {
      debugPrint("❌ Error al detectar municipio: $e");
    }
  }

  String _normalizarTexto(String str) {
    return str
        .toLowerCase()
        .replaceAll(RegExp(r'[áàäâ]'), 'a')
        .replaceAll(RegExp(r'[éèëê]'), 'e')
        .replaceAll(RegExp(r'[íìïî]'), 'i')
        .replaceAll(RegExp(r'[óòöô]'), 'o')
        .replaceAll(RegExp(r'[úùüû]'), 'u');
  }

  // ======================================================
  // 📤 Enviar denuncia correctamente al backend Django
  // ======================================================
  Future<void> _enviarDenuncia() async {
    if (!_formKey.currentState!.validate()) return;
    if (_archivo == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("📷 Debes capturar una foto o video antes de enviar")),
      );
      return;
    }

    setState(() => _cargando = true);

    try {
      final prefs = await SharedPreferences.getInstance();
      final telefono = prefs.getString('celular_invitado') ??
          _telefonoAnonimo ??
          'anonimo';

      var request = http.MultipartRequest(
          'POST', Uri.parse('$backendBase/crear_denuncia/'));

      // 🔹 Campos exactamente como los espera Django
      request.fields.addAll({
        'nombre_denuncia': _tipoSeleccionado ?? '',
        'descripcion': _descripcionCtrl.text,
        'municipio': _municipioSeleccionado ?? '',
        'telefono': telefono,
        'latitud': latitud?.toString() ?? '',
        'longitud': longitud?.toString() ?? '',
        'correo': widget.correoUsuario.trim(),
        'nombre': widget.nombreUsuario,
      });

      request.files.add(
          await http.MultipartFile.fromPath('archivo', _archivo!.path));

      var response = await request.send();
      var body = await response.stream.bytesToString();

      debugPrint("📨 Backend response: $body");

      if (response.statusCode == 200) {
        final data = jsonDecode(body);
        if (data['success'] == true) {
          if (!mounted) return;
          Navigator.pushReplacement(
            context,
            MaterialPageRoute(
              builder: (context) => ConfirmacionPage(
                radicado: data['radicado'] ?? 'Sin radicado',
                correo: widget.correoUsuario,
              ),
            ),
          );
        } else {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text("⚠️ ${data['error'] ?? 'Error desconocido'}")),
          );
        }
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text("Error del servidor: $body")),
        );
      }
    } catch (e) {
      debugPrint("❌ Excepción al enviar denuncia: $e");
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Error al enviar denuncia: $e")),
      );
    } finally {
      setState(() => _cargando = false);
    }
  }

  // ======================================================
  // 🎨 Interfaz
  // ======================================================
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("📸 Registrar Denuncia Ambiental"),
        backgroundColor: Colors.green.shade700,
      ),
      body: Container(
              width: double.infinity,
              height: double.infinity,
              decoration: const BoxDecoration(
                image: DecorationImage(
                  image: AssetImage('assets/Fondo.png'),
                  fit: BoxFit.cover,
                 
                ),
              ),
            
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              
              const SizedBox(height: 15),

              _tituloCampo("Tipo de Denuncia"),
              DropdownButtonFormField<String>(
                decoration: _decoracionInput(),
                value: _tipoSeleccionado,
                hint: const Text("Se selecciona automaticamente"),
                items: _tiposDenuncia
                    .map((d) => DropdownMenuItem(
                          value: d['nombre_denuncia'].toString(),
                          child: Text(d['nombre_denuncia'], style: const TextStyle(color: Color.fromARGB(183, 0, 0, 0), fontSize: 15),),
                        ))
                    .toList(),
                onChanged: null,
                validator: (v) =>
                    v == null ? "Se selecciona automaticamente" : null,
              ),
              const SizedBox(height: 15),

              _tituloCampo("Municipio"),
              DropdownButtonFormField<String>(
                decoration: _decoracionInput(),
                value: _municipioSeleccionado,
                hint: const Text("Se selecciona automaticamente"),
                items: _municipios
                    .map((m) => DropdownMenuItem(
                          value: m['id'].toString(),
                          child: Text(m['nombre_municipio'],style: const TextStyle(color: Color.fromARGB(183, 0, 0, 0), fontSize: 15),),
                          
                        ))
                    .toList(),
                onChanged: null ,
                validator: (v) => v == null ? "Se selecciona automaticamente" : null,
                
              ),
              const SizedBox(height: 15),

              TextFormField(
                controller: _descripcionCtrl,
                decoration: _decoracionInput(label: "Agrega la Descripción"),
                maxLines: 3,
                validator: (v) =>
                    v!.isEmpty ? "Ingrese la descripción del delito" : null,
              ),
              
              const SizedBox(height: 15),

              Text("📅 Fecha: $fechaActual",
                  style: const TextStyle(fontSize: 18, color: Colors.white) ),
              const SizedBox(height: 15),

              if (_telefonoAnonimo != null)
                Text("📱 Teléfono: $_telefonoAnonimo",
                    style: const TextStyle(
                        fontSize: 16, fontWeight: FontWeight.w600)),
            
              if (_archivo != null)
                    Center(
                      child: _archivo!.path.endsWith('.mp4')
                          ? const Icon(
                              Icons.video_library,
                              size: 200,
                              color: Colors.blue,
                            )
                          : ClipRRect(
                              borderRadius: BorderRadius.circular(12),
                              child: Image.file(
                                _archivo!,
                                height: 220,
                                width: 220,
                                fit: BoxFit.cover,
                              ),
                            ),
                    )
              else
                Container(
                  height: 220,
                  decoration: BoxDecoration(
                    color: Colors.grey.shade200,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.grey.shade400),
                  ),
                  child: const Center(
                    child: Text("📷 Esperando captura..."),
                  ),
                ),
              const SizedBox(height: 25),
              ElevatedButton.icon(
                onPressed: _enviarDenuncia,
                icon: const Icon(Icons.send, color: Colors.white),
                label: _cargando
                    ? const CircularProgressIndicator(color: Colors.white)
                    : const Text("Enviar Denuncia",
                        style: TextStyle(color: Colors.white, fontSize: 18)),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.green.shade700,
                  padding:
                      const EdgeInsets.symmetric(horizontal: 45, vertical: 15),
                ),
              ),
            ],
          ),
        ),
      ),
    ) 
  );
  }

  Widget _tituloCampo(String texto) => Text(
        texto,
        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
      );

  InputDecoration _decoracionInput({String? label}) => InputDecoration(
        labelText: label,
        filled: true,
        fillColor: const Color.fromARGB(255, 255, 255, 255),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      );
}
