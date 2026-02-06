import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_ecodenuncias_2/screen/denuncia.dart';
import 'package:flutter_ecodenuncias_2/screen/login.dart';
import 'package:flutter_ecodenuncias_2/screen/consulta.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';

class Home extends StatefulWidget {
  const Home({super.key});

  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  String nombreUsuario = "Invitado";
  String correoUsuario = "";

  @override
  void initState() {
    super.initState();
    _cargarUsuario();
  }

  // ======================================================
  // =                CARGAR DATOS DEL USUARIO            =
  // ======================================================
  Future<void> _cargarUsuario() async {
    final prefs = await SharedPreferences.getInstance();

    final nombre = prefs.getString('nombre') ?? "Invitado";
    final correo = prefs.getString('correo') ?? "";

    print("🏠 HOME → Nombre recibido: $nombre");
    print("🏠 HOME → Correo recibido: $correo");
    

    setState(() {
      nombreUsuario = nombre;
      correoUsuario = correo;
    });
  }

  // ======================================================
  // =                   CERRAR SESIÓN                    =
  // ======================================================
  Future<void> _cerrarSesion() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();

    if (!mounted) return;

    Navigator.pushReplacement(
      context,
      MaterialPageRoute(builder: (_) => const LoginPage()),
    );
  }

  void _mostrarDialogoCerrarSesion() {
    showDialog(
      context: context,
      builder: (_) => AlertDialog(
        title: const Text('Cerrar sesión'),
        content: const Text('¿Seguro que deseas cerrar sesión?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancelar'),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              _cerrarSesion();
            },
            child: const Text('Cerrar sesión', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );
  }

  // ======================================================
  // =           MENÚ SUPERIOR DE USUARIO                 =
  // ======================================================
  Widget _buildUserMenu() {
    return PopupMenuButton<String>(
      icon: const Icon(Icons.account_circle,
          color: Color.fromARGB(255, 53, 112, 44), size: 32),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
      onSelected: (value) {
        if (value == 'cerrar') _mostrarDialogoCerrarSesion();
      },
      itemBuilder: (_) => [
        PopupMenuItem<String>(
          value: 'usuario',
          enabled: false,
          child: Row(
            children: [
              const Icon(Icons.person, color: Colors.green),
              const SizedBox(width: 8),
              Text(
                nombreUsuario,
                style: const TextStyle(fontWeight: FontWeight.bold),
              ),
            ],
          ),
        ),
        const PopupMenuDivider(),
        const PopupMenuItem<String>(
          value: 'cerrar',
          child: Row(
            children: [
              Icon(Icons.logout, color: Colors.red),
              SizedBox(width: 8),
              Text('Cerrar sesión'),
            ],
          ),
        ),
      ],
    );
  }

  // ======================================================
  // =                        UI                          =
  // ======================================================
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      floatingActionButton: FloatingActionButton(
        backgroundColor: const Color(0xFF25D366),
        onPressed: () {},
        child: const FaIcon(FontAwesomeIcons.whatsapp, color: Colors.white),
      ),

      body: Container(
        decoration: const BoxDecoration(
          image: DecorationImage(
            image: AssetImage('assets/Fondo.png'),
            fit: BoxFit.cover,
          ),
        ),
        child: SafeArea(
          child: Column(
            children: [
              // Menú superior
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [_buildUserMenu()],
                ),
              ),

              Expanded(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    // Logo
                    Image.asset("assets/logoytexto.png", width: 330),

                    const SizedBox(height: 60),

                    Wrap(
                      alignment: WrapAlignment.center,
                      spacing: 20,
                      runSpacing: 50,
                      children: [
                        // ===== DENUNCIA =====
                        _buildMenuButton(
                          icon: Icons.campaign,
                          label: 'Denuncia',
                          onTap: () {
                            Navigator.push(
                              context,
                              MaterialPageRoute(
                                builder: (_) => Denuncia(
                                  correoUsuario: correoUsuario,
                                  nombreUsuario: nombreUsuario,
                                ),
                              ),
                            );
                          },
                        ),

                        // ===== CONSULTA =====
                        _buildMenuButton(
                          icon: Icons.search,
                          label: 'Consulta',
                          onTap: () {
                            Navigator.push(
                              context,
                              MaterialPageRoute(builder: (_) => Consulta()),
                            );
                          },
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // ======================================================
  // =            BOTONES PRINCIPALES                     =
  // ======================================================
  Widget _buildMenuButton({
    required IconData icon,
    required String label,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        width: 130,
        height: 130,
        decoration: BoxDecoration(
          color: Colors.white.withOpacity(0.75),
          borderRadius: BorderRadius.circular(12),
          boxShadow: const [
            BoxShadow(
              color: Colors.black26,
              blurRadius: 5,
              offset: Offset(2, 3),
            )
          ],
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 55, color: Colors.green.shade800),
            const SizedBox(height: 10),
            Text(
              label,
              style: TextStyle(
                color: Colors.green.shade900,
                fontWeight: FontWeight.bold,
                fontSize: 16,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
