class Municipio {
  final int id;
  final String nombreMunicipio;

  Municipio({required this.id, required this.nombreMunicipio});

  factory Municipio.fromJson(Map<String, dynamic> json) {
    return Municipio(
      id: json['id'],
      nombreMunicipio: json['nombre_municipio'],
    );
  }

  @override
  String toString() => nombreMunicipio; // 👈 útil para depurar
}