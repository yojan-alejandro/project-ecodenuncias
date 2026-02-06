class TipoDenuncia {
  final String nombreDenuncia;

  TipoDenuncia({required this.nombreDenuncia});

  factory TipoDenuncia.fromJson(Map<String, dynamic> json) {
    // Maneja tanto String como List<String>
    final raw = json['nombre_denuncia'];
    String nombre = "";

    if (raw is List && raw.isNotEmpty) {
      nombre = raw.first.toString();
    } else if (raw is String) {
      nombre = raw;
    }

    return TipoDenuncia(nombreDenuncia: nombre);
  }
}
