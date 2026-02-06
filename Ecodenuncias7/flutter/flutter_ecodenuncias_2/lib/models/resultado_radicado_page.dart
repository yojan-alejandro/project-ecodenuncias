import 'package:flutter/material.dart';

class ResultadoRadicadoPage extends StatelessWidget {
  final Map<String, dynamic> data;

  const ResultadoRadicadoPage({super.key, required this.data});

  String safe(dynamic value, {String fallback = "No disponible"}) {
    if (value == null) return fallback;
    final text = value.toString().trim();
    return text.isEmpty ? fallback : text;
  }

  @override
  Widget build(BuildContext context) {
    final denuncia = (data["denuncia"] is Map) ? data["denuncia"] : {};
    final archivos = (data["multimedias"] is List) ? data["multimedias"] : [];

    return Scaffold(
      appBar: AppBar(
        title: const Text("Resultado del Radicado"),
        centerTitle: true,
        backgroundColor: Colors.green,
      ),
      body: Container(
        width: double.infinity,
        height: double.infinity,
        decoration: const BoxDecoration(
          image: DecorationImage(
            image: AssetImage("assets/Fondo.png"), // ← TU IMAGEN AQUÍ
            fit: BoxFit.cover,                    // ajusta la imagen
          ),
        ),
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(35),
        child: Center(
           child: Card(
          elevation: 8,
          color: const Color.fromARGB(102, 255, 255, 255),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 25),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                
                _titulo("Radicado: ${safe(data['radicado'])}"),
                const Divider(height: 30),

                _item("Tipo", safe(data["tipo_requerimiento"])),
                _item("Estado", safe(data["estado"])),

                const SizedBox(height: 20),

                if (denuncia.isNotEmpty) ...[
                  _subtitulo("Datos de la Denuncia"),

                  _item("Nombre", safe(denuncia["nombre"])),
                  _item("Municipio", safe(denuncia["municipio"])),
                  _item("Fecha", safe(denuncia["fecha_creacion"])),
                  _item("Descripción", safe(denuncia["descripcion"])),
                  const SizedBox(height: 20),
                ],

                _mostrarListaArchivos(denuncia["multimedias"] ?? []),
                if ((denuncia["multimedias"] ?? []).isNotEmpty)
                _mostrarArchivoDirecto(denuncia["multimedias"][0]["url"]),


              ],
            ),
          ),
        ),
      ),
    ),
    )
    );
       
  }

  // ------------------------------------------------------------------
  // 🖼️ MOSTRAR LISTA DE ARCHIVOS (IMAGEN / VIDEO / PDF)
  // ------------------------------------------------------------------
  Widget _mostrarListaArchivos(List<dynamic> archivos) {
  if (archivos.isEmpty) {
    return _item("Archivos", "No hay archivos adjuntos");
  }
Widget _mostrarListaArchivos(List<dynamic> archivos) {
  return Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      _subtitulo("Archivos adjuntos"),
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
              _mostrarArchivoDirecto(archivo["url"] ?? ""),
            ],
          ),
        ),
    ],
  );
}
  return Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      _subtitulo("Archivos adjuntos"),
      for (var archivo in archivos)
        Padding(
          padding: const EdgeInsets.only(bottom: 10),
          child: _mostrarArchivoDirecto(archivo["url"] ?? ""),
        ),
    ],
  );
}
  // ------------------------------------------------------------------
  // 🖼️ MOSTRAR ARCHIVO DIRECTO (IMAGEN / VIDEO / PDF)
  // ------------------------------------------------------------------
  Widget _mostrarArchivoDirecto(String url) {
    if (url.isEmpty) {
      return const Text("URL del archivo no disponible");
    }

    if (url.endsWith(".png") ||
        url.endsWith(".jpg") ||
        url.endsWith(".jpeg") ||
        url.endsWith(".gif")) {
      return Image.network(url);
    } else if (url.endsWith(".mp4") || url.endsWith(".mov")) {
      return const Text("Visualización de videos no implementada.");
    } else if (url.endsWith(".pdf")) {
      return const Text("Visualización de PDFs no implementada.");
    } else {
      return const Text("Tipo de archivo no soportado para vista previa.");
    }
  }

  // ------------------------------------------------------------------
  // UI
  // ------------------------------------------------------------------




  // ------------------------------------------------------------------
  // UI
  // ------------------------------------------------------------------
  Widget _titulo(String texto) {
    return Text(
      texto,
      style: const TextStyle(fontSize: 23, fontWeight: FontWeight.bold),
    );
  }

  Widget _subtitulo(String texto) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 15),
      child: Text(
        texto,
        style: const TextStyle(
          fontSize: 19,
          fontWeight: FontWeight.w600,
          color: Colors.green,
        ),
      ),
    );
  }

  Widget _item(String titulo, String valor) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: RichText(
        text: TextSpan(
          style: const TextStyle(color: Colors.black87, fontSize: 16),
          children: [
            TextSpan(
              text: "$titulo: ",
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            TextSpan(text: valor),
          ],
        ),
      ),
    );
  }
}
