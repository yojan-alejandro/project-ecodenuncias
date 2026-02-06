import 'package:flutter/material.dart';
import 'package:flutter_ecodenuncias_2/screen/consultaDenuncia.dart';
class Consulta extends StatefulWidget {
  const Consulta({super.key});

  @override
  State<Consulta> createState() => _ConsultaState();
}

class _ConsultaState extends State<Consulta> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("EcoDenuncias"),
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
        child:Center(
           child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              
              _buildMenuButton(
                context,
                icon: Icons.campaign,
                label: 'Denuncia',
                onTap: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => const ConsultaRadicadoPage(),
                    ),
                  );
                },
              ),
              const SizedBox(height: 30),
              _buildMenuButton(
                context,
                icon: Icons.assignment,
                label: 'Solicitud',
                onTap: () {
                 
                  },
                ),
              ],
            ),
          ),
        ),
      ),
    );
    }
  }

  Widget _buildMenuButton(
    BuildContext context, {
    required IconData icon,
    required String label,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 150,
        padding: const EdgeInsets.symmetric(vertical: 18),
        decoration: BoxDecoration(
          color: const Color.fromARGB(124, 255, 255, 255),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: const Color.fromARGB(160, 255, 255, 255)),
          boxShadow: [
            BoxShadow(
              color: const Color.fromARGB(255, 225, 223, 223).withOpacity(0.1),
              blurRadius: 8,
              offset: const Offset(0, 4),
            )
          ],
        ),
        child: Column(
          children: [
            Icon(icon, size: 40, color: Colors.green),
            const SizedBox(height: 10),
            Text(
              label,
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w600,
              ),
            )
          ],
        ),
      ),
    );
  }
