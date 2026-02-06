import 'dart:io';
import 'package:dio/dio.dart';
import '../models/municipio.dart';
import '../models/tipo_denuncia.dart';

class ConexionService {
  static const String baseUrl = "http://10.197.123.26:8000/api/crear_denuncia/";

  Future<Map<String, dynamic>> cargarDatosIniciales() async {
    try {
      final dio = Dio();
      final response = await dio.get(
        baseUrl,
        options: Options(
          headers: {HttpHeaders.contentTypeHeader: "application/json"},
          receiveTimeout: const Duration(seconds: 10),
        ),
      );

      if (response.statusCode == 200) {
        final data = response.data;

        final municipios = (data['municipios'] as List)
            .map((e) => Municipio.fromJson(e))
            .toList();

        final denuncias = (data['denuncias'] as List)
            .map((e) => TipoDenuncia.fromJson(e))
            .toList();

        print("✅ Conectado al backend, municipios: ${municipios.length}");
        return {
          "municipios": municipios,
          "denuncias": denuncias,
        };
      } else {
        throw Exception("Código inesperado: ${response.statusCode}");
      }
    } on DioException catch (e) {
      print("❌ Error de conexión con el backend: ${e.message}");
      rethrow;
    }
  }
}
