import 'dart:convert';
import 'package:http/http.dart' as http;

class AuthService {
  static const String baseUrl = "http://10.197.123.26:8000/api"; // ← CÁMBIALA

  static Future<Map<String, dynamic>> recuperarPassword(String email) async {
    final url = Uri.parse("$baseUrl/recuperar_contraseña/");

    final response = await http.post(
      url,
      headers: {
        "Content-Type": "application/json",
      },
      body: jsonEncode({"email": email}),
    );

    return jsonDecode(response.body);
  }
}
