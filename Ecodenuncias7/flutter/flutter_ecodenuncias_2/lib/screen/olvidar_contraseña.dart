import 'package:flutter/material.dart';
import '../models/recuperarContraseña.dart';
import 'login.dart';
import 'crear_usuario.dart';
import 'textoOlvidarContraseña.dart'; // <-- AGREGA ESTA IMPORTACIÓN

class RecuperarContrasenaPage extends StatefulWidget {
  const RecuperarContrasenaPage({super.key});

  @override
  State<RecuperarContrasenaPage> createState() =>
      _RecuperarContrasenaPageState();
}

class _RecuperarContrasenaPageState extends State<RecuperarContrasenaPage> {
  final TextEditingController emailController = TextEditingController();
  final _formKey = GlobalKey<FormState>();

  bool captchaMarcado = false;
  bool cargando = false;

  // -----------------------------------------------------
  // 🚀 FUNCIÓN PRINCIPAL: ENVIAR PETICIÓN Y NAVEGAR
  // -----------------------------------------------------
  Future<void> _enviarCorreo() async {
    if (!_formKey.currentState!.validate()) return;

    if (!captchaMarcado) {
      _mostrarMensaje("Debes marcar el reCAPTCHA", Colors.red);
      return;
    }

    setState(() => cargando = true);

    final respuesta =
        await AuthService.recuperarPassword(emailController.text.trim());

    setState(() => cargando = false);

    // -----------------------------------------------
    // 🚀 SI EL ENVÍO FUE EXITOSO → IR A PANTALLA FINAL
    // -----------------------------------------------
    if (respuesta["success"] == true) {
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => PasswordRecoveredPage(
            email: respuesta["email"] ?? emailController.text.trim(),
          ),
        ),
      );
      return;
    }

    // ❌ ERROR
    _mostrarMensaje(respuesta["error"] ?? "Error desconocido", Colors.red);
  }

  // -----------------------------------------------------
  // 📌 Mostrar SnackBar
  // -----------------------------------------------------
  void _mostrarMensaje(String texto, Color color) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(texto),
        backgroundColor: color,
        duration: const Duration(seconds: 2),
      ),
    );
  }

  // -----------------------------------------------------
  // Navegaciones
  // -----------------------------------------------------
  void _irLogin() {
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(builder: (_) => const LoginPage()),
    );
  }

  void _irRegistro() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const RegistroPage()),
    );
  }

  // -----------------------------------------------------
  // UI PRINCIPAL
  // -----------------------------------------------------
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        width: double.infinity,
        height: double.infinity,
        decoration: const BoxDecoration(
          image: DecorationImage(
            image: AssetImage("assets/Fondo.png"),
            fit: BoxFit.cover,
          ),
        ),
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 30, vertical: 60),
          child: Column(
            children: [
              _buildHeader(),
              const SizedBox(height: 30),
              _buildFormulario(),
              const SizedBox(height: 20),
              _buildInstrucciones(),
              const SizedBox(height: 25),
              _buildEnlaces(),
            ],
          ),
        ),
      ),
    );
  }

  // -----------------------------------------------------
  // COMPONENTES
  // -----------------------------------------------------

  Widget _buildHeader() {
    return Column(
      children: [
        Image.asset('assets/logoytexto.png', height: 150),
        const SizedBox(height: 8),
        const Text(
          'Restablecer tu contraseña',
          style: TextStyle(
            fontSize: 22,
            fontWeight: FontWeight.bold,
            color: Colors.black87,
          ),
        ),
        const SizedBox(height: 10),
        const Text(
          'Ingrese su correo electrónico para recibir su nueva contraseña.',
          textAlign: TextAlign.center,
          style: TextStyle(color: Colors.black54),
        ),
      ],
    );
  }

  Widget _buildFormulario() {
    return Form(
      key: _formKey,
      child: Column(
        children: [
          _buildEmailInput(),
          const SizedBox(height: 20),
          _buildCaptcha(),
          const SizedBox(height: 25),
          _buildBotonEnviar(),
        ],
      ),
    );
  }

  Widget _buildEmailInput() {
    return TextFormField(
      controller: emailController,
      keyboardType: TextInputType.emailAddress,
      decoration: InputDecoration(
        hintText: 'Email',
        filled: true,
        fillColor: Colors.white.withOpacity(0.8),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: BorderSide.none,
        ),
      ),
      validator: (value) {
        if (value == null || value.isEmpty) return 'Ingrese su correo';

        final emailRegex = RegExp(r'^[\w\.-]+@[\w\.-]+\.\w+$');
        if (!emailRegex.hasMatch(value)) return 'Correo inválido';

        return null;
      },
    );
  }

  Widget _buildCaptcha() {
    return GestureDetector(
      onTap: () => setState(() => captchaMarcado = !captchaMarcado),
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white.withOpacity(0.9),
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: Colors.grey.shade400),
        ),
        child: Row(
          children: [
            Checkbox(
              value: captchaMarcado,
              onChanged: (v) => setState(() => captchaMarcado = v!),
            ),
            const Text("I’m not a robot"),
            const Spacer(),
            Image.asset('assets/logo.png', height: 25),
          ],
        ),
      ),
    );
  }

  Widget _buildBotonEnviar() {
    return cargando
        ? const CircularProgressIndicator(color: Colors.green)
        : ElevatedButton(
            onPressed: _enviarCorreo,
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.green[800],
              minimumSize: const Size(double.infinity, 50),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
              ),
            ),
            child: const Text(
              'Continuar',
              style: TextStyle(fontSize: 18, color: Colors.white),
            ),
          );
  }

  Widget _buildInstrucciones() {
    return const Text(
      'Asegúrese de ingresar el correo con el que se registró.',
      textAlign: TextAlign.center,
      style: TextStyle(color: Colors.black87, fontSize: 13),
    );
  }

  Widget _buildEnlaces() {
    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text('¿No tienes cuenta? ',
                style:
                    TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
            GestureDetector(
              onTap: _irRegistro,
              child:
                  const Text('Regístrate', style: TextStyle(color: Colors.black)),
            ),
          ],
        ),
        const SizedBox(height: 10),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            GestureDetector(
              onTap: _irLogin,
              child: const Text('¿Ya tienes una cuenta? ',
                  style: TextStyle(
                      color: Colors.black, fontWeight: FontWeight.bold)),
            ),
            GestureDetector(
              onTap: _irLogin,
              child:
                  const Text('Ingresa ahora', style: TextStyle(color: Colors.white)),
            ),
          ],
        ),
      ],
    );
  }
}
