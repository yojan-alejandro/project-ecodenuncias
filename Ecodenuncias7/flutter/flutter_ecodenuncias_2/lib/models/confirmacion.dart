import 'package:flutter/material.dart';

class ConfirmacionPage extends StatelessWidget {
  final String radicado;
  final String correo;

  const ConfirmacionPage({super.key, required this.radicado, required this.correo});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Confirmación de Denuncia')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text('✅ Denuncia enviada correctamente', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 20),
            Text('📄 Número de Radicado: $radicado', style: const TextStyle(fontSize: 18)),
            const SizedBox(height: 10),
            Text('📧 Correo de confirmación: $correo', style: const TextStyle(fontSize: 16)),
            const SizedBox(height: 30),
            ElevatedButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Volver'),
            ),
          ],
        ),
      ),
    );
  }
}
