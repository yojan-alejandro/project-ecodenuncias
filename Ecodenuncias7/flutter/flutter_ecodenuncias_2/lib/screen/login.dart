import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

// Pantallas
import 'package:flutter_ecodenuncias_2/screen/home.dart';
import 'package:flutter_ecodenuncias_2/screen/crear_usuario.dart';
import 'package:flutter_ecodenuncias_2/screen/olvidar_contraseña.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final TextEditingController _correoController = TextEditingController();
  final TextEditingController _contrasenaController = TextEditingController();

  bool _ocultarContrasena = true;
  bool _cargando = false;

  final String baseUrl = "http://10.197.123.26:8000/";

  @override
  void initState() {
    super.initState();
    _verificarSesionActiva();
  }

  // ====================================================
  // =          VERIFICAR SESIÓN ACTIVA                =
  // ====================================================
  Future<void> _verificarSesionActiva() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('token');
    final nombre = prefs.getString('nombre');

    if (token != null && token.isNotEmpty) {
      print("🔐 Sesión activa detectada");
      print("👤 Usuario guardado: $nombre");

      Navigator.pushReplacement(
        context,
        MaterialPageRoute(
          builder: (_) => Home(),
        ),
      );
    }
  }

  // ====================================================
  // =               INICIAR SESIÓN                     =
  // ====================================================
  Future<void> _iniciarSesion() async {
    final correo = _correoController.text.trim();
    final contrasena = _contrasenaController.text.trim();

    if (correo.isEmpty || contrasena.isEmpty) {
      _mostrarMensaje("Por favor ingrese su correo y contraseña");
      return;
    }

    setState(() => _cargando = true);

    try {
      final response = await http.post(
        Uri.parse('${baseUrl}api/login/'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({
          'username': correo,
          'password': contrasena,
        }),
      );

      setState(() => _cargando = false);

      print("🔍 STATUS LOGIN: ${response.statusCode}");
      print("🔍 RESPUESTA: ${response.body}");

      if (response.statusCode == 200) {
        final data = json.decode(response.body);

        final token = data['token'] ?? '';
        final nombre = data['nombre'] ?? 'Usuario';
        final correoUser = data['correo'] ?? correo;

        if (token.isEmpty) {
          _mostrarMensaje("Error: Token no recibido");
          return;
        }

        // Guardar datos localmente
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString('token', token);
        await prefs.setString('nombre', nombre);
        await prefs.setString('correo', correoUser);

        print("💾 SESIÓN GUARDADA");
        print("👤 Nombre: $nombre");
        print("📧 Correo: $correoUser");
        print("🔑 Token: $token");

        _mostrarMensaje("Bienvenido $nombre");

        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (_) => Home()),
        );
      } else {
        final body =
            response.body.isNotEmpty ? json.decode(response.body) : null;
        final mensajeError =
            body?['error'] ?? "Correo o contraseña incorrectos";
        _mostrarMensaje(mensajeError);
      }
    } catch (e) {
      setState(() => _cargando = false);
      _mostrarMensaje("Error de conexión: $e");
    }
  }

  // ====================================================
  // =                   MODO INVITADO                 =
  // ====================================================
  void _modoInvitado() {
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(builder: (_) => const Home()),
    );
  }

  // ====================================================
  // =                 REDIRECCIONES                    =
  // ====================================================
  void _irCrearUsuario() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const RegistroPage()),
    );
  }

  void _irRecuperarContrasena() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const RecuperarContrasenaPage()),
    );
  }

  // ====================================================
  // =                    MENSAJES                     =
  // ====================================================
  void _mostrarMensaje(String mensaje) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(mensaje),
        behavior: SnackBarBehavior.floating,
        backgroundColor: Colors.green.shade800,
      ),
    );
  }

  // ====================================================
  // =                       UI                         =
  // ====================================================
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          // Fondo
          Container(
            decoration: const BoxDecoration(
              image: DecorationImage(
                image: AssetImage('assets/Fondo.png'),
                fit: BoxFit.cover,
              ),
            ),
          ),

          // Formulario
          Center(
            child: SingleChildScrollView(
              padding:
                  const EdgeInsets.symmetric(horizontal: 30, vertical: 40),
              child: Column(
                children: [
                  Image.asset('assets/logoytexto.png', height: 150),
                  const SizedBox(height: 20),
                  const Text(
                    "INICIO DE SESIÓN",
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1.0,
                    ),
                  ),
                  const SizedBox(height: 30),

                  _campoTexto(
                    controller: _correoController,
                    hintText: "Correo electrónico",
                    icono: Icons.email,
                  ),
                  const SizedBox(height: 15),
                  _campoTexto(
                    controller: _contrasenaController,
                    hintText: "Contraseña",
                    icono: Icons.lock,
                    esContrasena: true,
                  ),
                  const SizedBox(height: 10),
                  _opcionesLogin(),
                  const SizedBox(height: 10),

                  _cargando
                      ? const CircularProgressIndicator(color: Colors.white)
                      : Column(
                          children: [
                            _boton(
                              "ACCEDER",
                              const Color.fromARGB(194, 67, 160, 72),
                              onPressed: _iniciarSesion,
                            ),
                            const SizedBox(height: 10),
                            _boton(
                              "INVITADO",
                              const Color.fromARGB(194, 67, 160, 72),
                              onPressed: _modoInvitado,
                            ),
                          ],
                        ),

                  const SizedBox(height: 25),
                  _mensajeInformativo(),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  // ====================================================
  // =                  WIDGETS REUSABLES               =
  // ====================================================
  Widget _campoTexto({
    required TextEditingController controller,
    required String hintText,
    required IconData icono,
    bool esContrasena = false,
  }) {
    return TextField(
      controller: controller,
      obscureText: esContrasena ? _ocultarContrasena : false,
      decoration: InputDecoration(
        prefixIcon: Icon(icono, color: Colors.white),
        suffixIcon: esContrasena
            ? IconButton(
                icon: Icon(
                  _ocultarContrasena
                      ? Icons.visibility_off
                      : Icons.visibility,
                  color: Colors.white70,
                ),
                onPressed: () =>
                    setState(() => _ocultarContrasena = !_ocultarContrasena),
              )
            : null,
        hintText: hintText,
        hintStyle: const TextStyle(color: Colors.white70),
        filled: true,
        fillColor: Colors.white.withOpacity(0.2),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(25),
          borderSide: BorderSide.none,
        ),
      ),
      style: const TextStyle(color: Colors.white),
    );
  }

  Widget _boton(String texto, Color color, {required VoidCallback onPressed}) {
    return SizedBox(
      width: double.infinity,
      child: ElevatedButton(
        onPressed: onPressed,
        style: ElevatedButton.styleFrom(
          backgroundColor: color,
          padding: const EdgeInsets.symmetric(vertical: 14),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(25),
          ),
          elevation: 5,
        ),
        child: Text(
          texto,
          style: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.bold,
            color: Colors.white,
          ),
        ),
      ),
    );
  }

  Widget _opcionesLogin() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        TextButton(
          onPressed: _irRecuperarContrasena,
          child: const Text(
            "¿Olvidaste tu contraseña?",
            style: TextStyle(color: Colors.white70),
          ),
        ),
        const Text("|", style: TextStyle(color: Colors.white60)),
        TextButton(
          onPressed: _irCrearUsuario,
          child: const Text(
            "Crear Usuario",
            style: TextStyle(color: Colors.white70),
          ),
        ),
      ],
    );
  }

  Widget _mensajeInformativo() {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.20),
        borderRadius: BorderRadius.circular(8),
      ),
      child: const Text(
        "Para realizar un seguimiento detallado de sus denuncias y solicitudes debe registrarse.\n\n"
        "Si la denuncia es anónima, ingrese como invitado e indique su número telefónico para recibir el radicado.",
        textAlign: TextAlign.center,
        style: TextStyle(color: Color.fromARGB(255, 255, 255, 255), fontSize: 13),
      ),
    );
  }
}
