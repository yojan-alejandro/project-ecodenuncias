import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_ecodenuncias_2/screen/home.dart';
import 'package:flutter_ecodenuncias_2/screen/login.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final prefs = await SharedPreferences.getInstance();
  final logueado = prefs.getBool('logueado') ?? false;

  runApp(MyApp(estaLogueado: logueado));
}

class MyApp extends StatelessWidget {
  final bool estaLogueado;

  const MyApp({super.key, required this.estaLogueado});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Eco Denuncias',
      theme: ThemeData(primarySwatch: Colors.green),
      home: estaLogueado ? const Home() : const LoginPage(),
    );
  }
}
