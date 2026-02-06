import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:flutter_ecodenuncias_2/screen/login.dart';

class RegistroPage extends StatefulWidget {
  const RegistroPage({super.key});

  @override
  State<RegistroPage> createState() => _RegistroPageState();
}

class _RegistroPageState extends State<RegistroPage> {
  final _formKey = GlobalKey<FormState>();
  bool aceptoTerminos = false;
  bool _cargando = false;

  final TextEditingController nombresController = TextEditingController();
  final TextEditingController apellidosController = TextEditingController();
  final TextEditingController idController = TextEditingController();
  final TextEditingController telefonoController = TextEditingController();
  final TextEditingController emailController = TextEditingController();

  final String baseUrl = "http://10.197.123.26:8000/api/usuario/";

  /// ✅ Enviar datos al backend
  Future<void> _registrarUsuario() async {
  if (!_formKey.currentState!.validate() || !aceptoTerminos) {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text("Debe completar todos los campos y aceptar los términos.")),
    );
    return;
  }

  setState(() => _cargando = true);

  final data = {
    'first_name': nombresController.text.trim(),
    'last_name': apellidosController.text.trim(),
    'identificacion': idController.text.trim(),
    'telefono': telefonoController.text.trim(),
    'email': emailController.text.trim(),
  };

  try {
    final response = await http.post(
      Uri.parse(baseUrl),
      headers: {'Content-Type': 'application/json'},
      body: json.encode(data),
    );

    setState(() => _cargando = false);

    if (response.statusCode == 201) {
      final jsonData = json.decode(response.body);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(jsonData['mensaje'] ?? 'Usuario creado con éxito')),
      );

      Future.delayed(const Duration(seconds: 2), () {
        Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => const LoginPage()));
      });
    } else {
      final error = json.decode(response.body);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(error['mensaje'] ?? 'Error al registrar usuario')),
      );
    }
  } catch (e) {
    setState(() => _cargando = false);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Error de conexión con el servidor: $e')),
    );
  }
}

  void _irLogin() {
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(builder: (_) => const LoginPage()),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SingleChildScrollView(
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 30, vertical: 50),
          decoration: const BoxDecoration(
            image: DecorationImage(
              image: AssetImage('assets/Fondo.png'),
              fit: BoxFit.cover,
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Image.asset('assets/logoytexto.png', height: 150),
              const SizedBox(height: 10),
              
              Text('Registro', style: TextStyle(fontSize: 20, color: const Color.fromARGB(255, 16, 90, 20))),
              const SizedBox(height: 30),
              Form(
                key: _formKey,
                child: Column(
                  children: [
                    _buildTextField('Nombres', nombresController),
                    _buildTextField('Apellidos', apellidosController),
                    _buildTextField('Identificación', idController, keyboardType: TextInputType.number),
                    _buildTextField('Teléfono', telefonoController, keyboardType: TextInputType.phone),
                    _buildTextField('Correo electrónico', emailController, keyboardType: TextInputType.emailAddress),
                    const SizedBox(height: 20),
                    Row(
                      children: [
                        Checkbox(
                          value: aceptoTerminos,
                          onChanged: (value) => setState(() => aceptoTerminos = value!),
                        ),
                        Expanded(
                          child: Text('Acepto los términos y condiciones', style: TextStyle(color: const Color.fromARGB(255, 0, 0, 0))),
                        )
                      ],
                    ),
                    const SizedBox(height: 20),
                    _cargando
                        ? const CircularProgressIndicator(color: Colors.green)
                        : ElevatedButton(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.green[700],
                              minimumSize: const Size(double.infinity, 50),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                            ),
                            onPressed: _registrarUsuario,
                            child: const Text('Registrarse', style: TextStyle(fontSize: 18, color: Colors.white)),
                          ),
                    const SizedBox(height: 15),
                    GestureDetector(
                      onTap: _irLogin,
                      child: const Text(
                        '¿Ya tienes cuenta? Inicia sesión',
                        style: TextStyle(color: Color.fromARGB(255, 235, 237, 239), decoration: TextDecoration.underline),
                      ),
                    ),
                    const SizedBox(height: 20),
                    Text('Eco-Denuncias © 2025 CRC', style: TextStyle(color: const Color.fromARGB(255, 250, 250, 250))),
                  ],
                ),
              )
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTextField(String hint, TextEditingController controller,
      {TextInputType keyboardType = TextInputType.text}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: TextFormField(
        controller: controller,
        keyboardType: keyboardType,
        validator: (value) => value == null || value.isEmpty ? 'Este campo es obligatorio' : null,
        decoration: InputDecoration(
          hintText: hint,
          filled: true,
          fillColor: Colors.white.withOpacity(0.8),
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: BorderSide.none),
        ),
      ),
    );
  }
}
