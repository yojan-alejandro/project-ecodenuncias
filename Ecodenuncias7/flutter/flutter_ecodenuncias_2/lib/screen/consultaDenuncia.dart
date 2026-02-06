import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

import 'package:flutter_ecodenuncias_2/models/resultado_radicado_page.dart';

class ConsultaRadicadoPage extends StatefulWidget {
  const ConsultaRadicadoPage({super.key});

  @override
  State<ConsultaRadicadoPage> createState() => _ConsultaRadicadoPageState();
}

class _ConsultaRadicadoPageState extends State<ConsultaRadicadoPage> {
  final TextEditingController _radicadoController = TextEditingController();
  final GlobalKey<FormState> _formKey = GlobalKey<FormState>();
  bool cargando = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Consultar Radicado"),
        backgroundColor: Colors.green,
        centerTitle: true,
      ),
      body: Container(
        width: double.infinity,
        height: double.infinity,
        decoration: const BoxDecoration(
          image: DecorationImage(
            image: AssetImage("assets/Fondo.png"), // ← TU IMAGEN AQUÍ
            fit: BoxFit.cover,                    // ajusta la imagen
          ),
        ),
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Card(
            elevation: 8,
            color: const Color.fromARGB(202, 255, 255, 255),
           
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(18),
              side: const BorderSide(color: Colors.white),
            ),
            child: Padding(
              padding: const EdgeInsets.all(25),
              child: Form(
                key: _formKey,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Text(
                      "Ingrese el número de radicado",
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                      ),
                    ),

                    const SizedBox(height: 25),

                    // CAMPO RADICADO ALFANUMÉRICO
                    TextFormField(
                      controller: _radicadoController,
                      keyboardType: TextInputType.text,
                      textCapitalization: TextCapitalization.characters,
                      decoration: InputDecoration(
                        labelText: "Radicado (Ej: D-A1B2C3D4)",
                        prefixIcon: const Icon(Icons.confirmation_number),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      validator: (value) {
                        value = value?.trim();

                        if (value == null || value.isEmpty) {
                          return "El radicado es obligatorio";
                        }

                        // Validar formato permitido: Letras, números y guión
                        final regex = RegExp(r'^[A-Za-z0-9\-]+$');

                        if (!regex.hasMatch(value)) {
                          return "El radicado solo puede incluir letras, números y guiones";
                        }

                        if (value.length < 6) {
                          return "El radicado es demasiado corto";
                        }

                        return null;
                      },
                    ),

                    const SizedBox(height: 30),

                    // BOTÓN
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: cargando
                            ? null
                            : () {
                                if (_formKey.currentState!.validate()) {
                                  final radicado =
                                      _radicadoController.text.trim();
                                  _buscarRadicado(radicado);
                                }
                              },
                        style: ElevatedButton.styleFrom(
                          padding: const EdgeInsets.symmetric(vertical: 16),
                          backgroundColor: Colors.green,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                          ),
                        ),
                        child: cargando
                            ? const CircularProgressIndicator(
                                color: Colors.white)
                            : const Text(
                                "Buscar",
                                style: TextStyle(fontSize: 18, color: Colors.white),
                                 
                              ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    ),

    );
  }

  // ==============================
  //    CONSULTA AL BACKEND
  // ==============================
  Future<void> _buscarRadicado(String radicado) async {
    setState(() => cargando = true);

    try {
      final url = Uri.parse(
        "http://10.197.123.26:8000/api/obtenerRequerimiento/?radicado=$radicado",
      );

      final respuesta = await http.get(url);
      final data = json.decode(respuesta.body);

      if (respuesta.statusCode == 200) {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => ResultadoRadicadoPage(data: data),
          ),
        );
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(data["error"] ?? "Radicado no encontrado")),
        );
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Error de conexión con el servidor")),
      );
    } finally {
      setState(() => cargando = false);
    }
  }
}
