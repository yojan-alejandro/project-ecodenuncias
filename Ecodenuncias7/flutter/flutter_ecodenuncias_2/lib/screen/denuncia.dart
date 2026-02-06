import 'package:flutter/material.dart';
import 'package:flutter_ecodenuncias_2/screen/crear_denuncia.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';

class Denuncia extends StatefulWidget {
  final String correoUsuario;
  final String nombreUsuario;

  const Denuncia({
    super.key,
    required this.correoUsuario,
    required this.nombreUsuario,
  });

  @override
  State<Denuncia> createState() => _DenunciaState();
}

class _DenunciaState extends State<Denuncia> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [

          /// 🌿 Fondo con imagen
          Positioned.fill(
            child: Image.asset(
              "assets/Fondo.png",
              fit: BoxFit.cover,
            ),
          ),

          /// 📄 Contenido principal
          SafeArea(
            child: Column(
              children: [
                const SizedBox(height: 10),

                /// Logo superior
                Image.asset(
                  "assets/logoytexto.png",
                  width: 300,
                  fit: BoxFit.contain,
                ),

                const SizedBox(height: 20),

                /// 🧩 Grid de opciones
                Expanded(
                  child: GridView.count(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 40, vertical: 20),
                    crossAxisCount: 2,
                    mainAxisSpacing: 20,
                    crossAxisSpacing: 20,
                    childAspectRatio: 0.95,
                    children: [
                      _buildOpcion("Deforestación", "assets/deforestacion2.png"),
                      _buildOpcion("Contaminación", "assets/contaminacion.png"),
                      _buildOpcion("Tráfico de Especies",
                          "assets/traficoDeAnimales.png"),
                      _buildOpcion(
                          "Minería ilegal", "assets/minediraIlegal.png"),
                      _buildOpcion("Otros Delitos", "assets/otrosDelitos.png"),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),

      /// 🟢 Botón de WhatsApp
      floatingActionButton: FloatingActionButton(
        backgroundColor: const Color(0xFF25D366),
        onPressed: () {
          // TODO: Abrir WhatsApp
        },
        child: const FaIcon(
          FontAwesomeIcons.whatsapp,
          color: Colors.white,
          size: 28,
        ),
      ),
    );
  }

  /// 🔳 Widget modular para cada tarjeta
  Widget _buildOpcion(String tipo, String imagePath) {
    return InkWell(
      onTap: () => _abrirCrearDenuncia(tipo),
      borderRadius: BorderRadius.circular(18),
      splashColor: Colors.green.withOpacity(0.2),

      child: Container(
        decoration: BoxDecoration(
          color: Colors.white.withOpacity(0.90),
          borderRadius: BorderRadius.circular(18),
          boxShadow: const [
            BoxShadow(
              color: Colors.black26,
              blurRadius: 6,
              offset: Offset(2, 3),
            ),
          ],
        ),

        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Image.asset(
              imagePath,
              width: 75,
              height: 75,
              fit: BoxFit.contain,
            ),
            const SizedBox(height: 12),
            Text(
              tipo,
              textAlign: TextAlign.center,
              style: const TextStyle(
                color: Colors.green,
                fontWeight: FontWeight.bold,
                fontSize: 15,
              ),
            ),
          ],
        ),
      ),
    );
  }

  /// 🚀 Navegación limpia y mantenible
  void _abrirCrearDenuncia(String tipoSeleccionado) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => CrearDenuncia(
          tipoInicial: tipoSeleccionado,
          correoUsuario: widget.correoUsuario,   // ✔ CORRECTO
          nombreUsuario: widget.nombreUsuario,   // ✔ CORRECTO
        ),
      ),
    );
  }
}
