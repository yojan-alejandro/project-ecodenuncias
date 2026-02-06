import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

class ListaRadicadoPage extends StatefulWidget {
  const ListaRadicadoPage({super.key});

  @override
  State<ListaRadicadoPage> createState() => _ListaRadicadoPageState();
}

class _ListaRadicadoPageState extends State<ListaRadicadoPage> {
  final TextEditingController _radicadoCtrl = TextEditingController();

  Map<String, dynamic>? data;
  bool cargando = false;
  String? error;

  // ============================================================
  //  🔍 FUNCIÓN PARA CONSULTAR RADICADO
  // ============================================================
  Future<void> buscarRadicado() async {
    final radicado = _radicadoCtrl.text.trim();

    if (radicado.isEmpty) {
      setState(() => error = "Ingrese un número de radicado.");
      return;
    }

    setState(() {
      cargando = true;
      error = null;
      data = null;
    });

    final url = Uri.parse(
      "http://10.197.123.26:8000/api/obtenerRequerimiento/?radicado=$radicado",
    );

    try {
      final res = await http.get(url);

      final body = json.decode(res.body);

      if (res.statusCode == 200 && body is Map<String, dynamic>) {
        setState(() => data = body);
      } else {
        setState(() => error = body["error"] ?? "Error inesperado.");
      }
    } catch (e) {
      setState(() => error = "Error de conexión con el servidor.");
    } finally {
      setState(() => cargando = false);
    }
  }

  // ============================================================
  //  📄 TARJETA PROFESIONAL DEL RADICADO
  // ============================================================
  Widget _buildCard() {
    if (data == null) return const SizedBox();

    return Card(
      elevation: 8,
      margin: const EdgeInsets.only(top: 10),
      shadowColor: Colors.black26,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              "📄 Detalles del Requerimiento",
              style: TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.bold,
                color: Colors.blue.shade800,
              ),
            ),
            const SizedBox(height: 8),
            const Divider(),

            _dato("Radicado", data!["radicado"]),
            _dato("Tipo", data!["tipo"]), // ← CORREGIDO
            _dato("Estado", data!["estado"]),

            const SizedBox(height: 10),
            Text(
              "📌 Datos de la Denuncia",
              style: TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 17,
                color: Colors.black87,
              ),
            ),
            const SizedBox(height: 10),

            _dato("Nombre", data!["nombre_denuncia"]),
            _dato("Descripción", data!["descripcion_denuncia"]),
            _dato("Fecha", data!["fecha_creacion"]),
            _dato("Municipio", data!["municipio"]),

            const SizedBox(height: 20),
            _mostrarMultimedias(data!["multimedias"] ?? []),
          ],
        ),
      ),
    );
  }

  // ============================================================
  //  📎 MOSTRAR ARCHIVOS ADJUNTOS (Imagen / Video / Otros)
  // ============================================================
Widget _mostrarMultimedias(List<dynamic> archivos) {
  return Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      
      for (var archivo in archivos)
        Padding(
          padding: const EdgeInsets.only(bottom: 15),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [

              Text(
                archivo["nombre"] ?? "Archivo",
                style: const TextStyle(
                  fontWeight: FontWeight.bold,
                  fontSize: 15,
                ),
              ),

              const SizedBox(height: 8),

              _vistaArchivo(archivo["url"], archivo["tipo"]),
            ],
          ),
        ),
    ],
  );
}
Widget _vistaArchivo(String url, String tipo) {
  final lower = url.toLowerCase();

  // IMAGEN
  if (lower.endsWith(".jpg") ||
      lower.endsWith(".jpeg") ||
      lower.endsWith(".png") ||
      lower.endsWith(".gif")) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(12),
      child: Image.network(
        url,
        height: 200,
        fit: BoxFit.cover,
        errorBuilder: (_, __, ___) =>
            const Text("No se pudo cargar la imagen"),
      ),
    );
  }

  // VIDEO (puedes integrar video_player)
  if (lower.endsWith(".mp4") || lower.endsWith(".mov") || lower.endsWith(".avi")) {
    return Container(
      height: 180,
      decoration: BoxDecoration(
        color: Colors.black12,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Center(
        child: Text(
          "Video disponible\n$url\n(Integrar video_player)",
          textAlign: TextAlign.center,
        ),
      ),
    );
  }

  // PDF U OTRO ARCHIVO
  return ElevatedButton.icon(
    onPressed: () {
      // usa url_launcher aquí
    },
    icon: const Icon(Icons.picture_as_pdf),
    label: const Text("Abrir archivo PDF"),
    style: ElevatedButton.styleFrom(
      backgroundColor: Colors.red,
      foregroundColor: Colors.white,
    ),
  );
}


  // ============================================================
  //  📌 WIDGET PARA MOSTRAR DATOS SEGUROS
  // ============================================================
  Widget _dato(String titulo, dynamic valor) {
    final val = (valor == null || valor.toString().trim().isEmpty)
        ? "No disponible"
        : valor.toString();

    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            "$titulo: ",
            style: const TextStyle(
              fontWeight: FontWeight.bold,
              color: Colors.black87,
            ),
          ),
          Expanded(
            child: Text(
              val,
              style: const TextStyle(color: Colors.black54),
            ),
          ),
        ],
      ),
    );
  }

  // ============================================================
  //  🖥 UI PRINCIPAL
  // ============================================================
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Consulta de Radicados"),
        centerTitle: true,
        backgroundColor: Colors.blue.shade800,
      ),
      
      body: Padding(
        padding: const EdgeInsets.all(22),
        child: Column(
          children: [
            TextField(
              controller: _radicadoCtrl,
              decoration: InputDecoration(
                labelText: "Número de radicado",
                prefixIcon: const Icon(Icons.search),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(14),
                ),
              ),
            ),

            const SizedBox(height: 14),

            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: cargando ? null : buscarRadicado,
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.all(14),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                ),
                child: cargando
                    ? const CircularProgressIndicator(color: Colors.white)
                    : const Text("Consultar", style: TextStyle(fontSize: 17)),
              ),
            ),

            const SizedBox(height: 20),

            if (error != null)
              Text(
                error!,
                style: const TextStyle(color: Colors.red, fontSize: 16),
              ),

            Expanded(
              child: SingleChildScrollView(
                child: _buildCard(),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
