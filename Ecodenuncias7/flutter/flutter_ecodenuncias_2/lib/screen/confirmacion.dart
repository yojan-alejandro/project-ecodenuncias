import 'package:flutter/material.dart';
import 'package:flutter_ecodenuncias_2/screen/home.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';


class ConfirmacionPage extends StatefulWidget {
  final String radicado;
  final String correo; // correo REAL pasado desde SharedPreferences
 
  const ConfirmacionPage({
    super.key,
    required this.radicado,
    required this.correo,
  });

  @override
  State<ConfirmacionPage> createState() => _ConfirmacionPageState();
}

class _ConfirmacionPageState extends State<ConfirmacionPage> {
  bool correoEnviado = false;

  @override
  void initState() {
    super.initState();
    _enviarCorreo();
  }

  Future<void> _enviarCorreo() async {
    // Validación profesional para evitar spam al backend
     final email = widget.correo.trim();

    print("📧 Correo recibido en ConfirmacionPage: '$email'");

  // Si viene "null", vacío o sin @ → no enviar
  if (email.isEmpty || email.toLowerCase() == "null") {
    print("⚠ Correo vacío o null. No se enviará correo.");
    return;
  }

    // Validación profesional de correo
    final emailRegExp = RegExp(
      r"^[\w\.\-]+@([\w\-]+\.)+[a-zA-Z]{2,7}$"
    );

    if (email.isEmpty || !emailRegExp.hasMatch(email)) {
      print("⚠ Correo inválido o usuario anónimo. No se enviará correo.");
      return;
    } 

    final url = Uri.parse('http://10.197.123.26:8000/api/enviar_radicado/');

    try {
      final response = await http.post(
        url,
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'correo': widget.correo,
          'radicado': widget.radicado,
        }),
      );  

      print("📨 Backend response: ${response.body}");

      if (response.statusCode == 200) {
        setState(() => correoEnviado = true);
      } else {
        print("❌ Error al enviar correo: ${response.body}");
      }
    } catch (e) {
      print("❌ Error de conexión: $e");
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        width: double.infinity,
        height: double.infinity,
        decoration: const BoxDecoration(
          image: DecorationImage(
            image: AssetImage('assets/Fondo.png'),
            fit: BoxFit.cover,
          ),
        ),
        child: Center(
          child: SingleChildScrollView(
            child: Column(
              children: [
                Image.asset('assets/logoytexto.png', width: 150, height: 150),
                const SizedBox(height: 10),
                const Text(
                  'Gracias por Denunciar',
                  style: TextStyle(
                    fontSize: 26,
                    fontWeight: FontWeight.bold,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 20),
                Container(
                  margin: const EdgeInsets.symmetric(horizontal: 30),
                  padding: const EdgeInsets.symmetric(vertical: 25, horizontal: 20),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.95),
                    borderRadius: BorderRadius.circular(15),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.15),
                        blurRadius: 10,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Column(
                    children: [
                      Text(
                        widget.radicado,
                        style: const TextStyle(
                          fontSize: 36,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFF2E7D32),
                        ),
                      ),
                      const SizedBox(height: 20),
                      Text(
                        correoEnviado
                            ? "Tu denuncia fue radicada con éxito.\n"
                                "Se envió un comprobante al correo:\n"
                                "${widget.correo}"
                            : "Procesando el envío de comprobante...",
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          color: Colors.grey.shade800,
                          fontSize: 15,
                          height: 1.4,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 30),
                ElevatedButton(
                onPressed: () {
                  Navigator.pushAndRemoveUntil(
                    context,
                    MaterialPageRoute(builder: (context) => Home()), 
                    (route) => false,
                  );
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.green.shade700,
                  padding: const EdgeInsets.symmetric(horizontal: 60, vertical: 15),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(30),
                  ),
                ),
                child: const Text(
                  "Finalizar",
                  style: TextStyle(fontSize: 18, color: Colors.white),
                ),
              )


              ],
            ),
          ),
        ),
      ),
    );
  }
}
