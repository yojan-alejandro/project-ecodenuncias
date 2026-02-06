// import 'package:flutter/material.dart';
// import 'package:shared_preferences/shared_preferences.dart';
// import 'package:http/http.dart' as http;
// import 'dart:convert';
// import 'package:flutter_ecodenuncias_1/screen/home.dart';

// class InvitadoTelefono extends StatefulWidget {
//   const InvitadoTelefono({super.key});

//   @override
//   State<InvitadoTelefono> createState() => _InvitadoTelefonoState();
// }

// class _InvitadoTelefonoState extends State<InvitadoTelefono> {
//   final TextEditingController _telefonoController = TextEditingController();
//   bool _cargando = false;

//   Future<void> _registrarInvitado() async {
//     final telefono = _telefonoController.text.trim();

//     if (telefono.isEmpty) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         const SnackBar(content: Text('Por favor ingresa tu número de teléfono')),
//       );
//       return;
//     }

//     setState(() => _cargando = true);

//     try {
//       // 🔹 Llamar al endpoint Django para registrar o actualizar el teléfono
//       final response = await http.post(
//         Uri.parse('http://10.197.123.26:8000/api/registrar_telefono/'),
//         body: {'celular': telefono},
//       );

//       final data = json.decode(response.body);

//       if (response.statusCode == 200 && data['success'] == true) {
//         // 🔹 Guardar el número localmente
//         final prefs = await SharedPreferences.getInstance();
//         await prefs.setString('celular_invitado', telefono);

//         ScaffoldMessenger.of(context).showSnackBar(
//           SnackBar(content: Text('✅ Número registrado: $telefono')),
//         );

//         // 🔹 Ir al Home
//         if (!mounted) return;
//         Navigator.pushReplacement(
//           context,
//           MaterialPageRoute(builder: (_) => const Home()),
//         );
//       } else {
//         ScaffoldMessenger.of(context).showSnackBar(
//           SnackBar(content: Text('⚠️ Error: ${data['error'] ?? 'No se pudo registrar'}')),
//         );
//       }
//     } catch (e) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         SnackBar(content: Text('❌ Error de conexión: $e')),
//       );
//     } finally {
//       setState(() => _cargando = false);
//     }
//   }

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: Colors.green.shade50,
//       appBar: AppBar(
//         title: const Text('Ingresar como invitado'),
//         backgroundColor: Colors.green.shade700,
//       ),
//       body: Padding(
//         padding: const EdgeInsets.all(20),
//         child: Column(
//           mainAxisAlignment: MainAxisAlignment.center,
//           children: [
//             const Text(
//               'Ingresa tu número de teléfono para continuar como invitado',
//               style: TextStyle(fontSize: 18),
//               textAlign: TextAlign.center,
//             ),
//             const SizedBox(height: 20),
//             TextField(
//               controller: _telefonoController,
//               keyboardType: TextInputType.phone,
//               decoration: InputDecoration(
//                 labelText: 'Número de teléfono',
//                 border: OutlineInputBorder(
//                   borderRadius: BorderRadius.circular(12),
//                 ),
//                 prefixIcon: const Icon(Icons.phone),
//               ),
//             ),
//             const SizedBox(height: 30),
//             _cargando
//                 ? const CircularProgressIndicator()
//                 : ElevatedButton(
//                     onPressed: _registrarInvitado,
//                     style: ElevatedButton.styleFrom(
//                       backgroundColor: Colors.green.shade700,
//                       minimumSize: const Size(double.infinity, 50),
//                     ),
//                     child: const Text(
//                       'Continuar como Invitado',
//                       style: TextStyle(fontSize: 18),
//                     ),
//                   ),
//           ],
//         ),
//       ),
//     );
//   }
// }
