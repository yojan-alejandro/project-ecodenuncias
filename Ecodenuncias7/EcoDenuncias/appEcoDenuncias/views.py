from django.contrib import messages
from django.shortcuts import render,redirect, get_object_or_404
import string
import random
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt

from appEcoDenuncias.models import *

# para correo
from django.contrib.auth import login as django_login ,authenticate
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_exempt, ensure_csrf_cookie
from rest_framework.decorators import api_view
from rest_framework.decorators import permission_classes #necesario ?
from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.template.loader import get_template
from smtplib import SMTPException
from rest_framework.response import Response
from rest_framework import status
from appEcoDenuncias.serializers import *
from dotenv import load_dotenv
load_dotenv()
from django.http import JsonResponse
import requests
from django.shortcuts import render, redirect
from django.conf import settings
import json
from rest_framework.parsers import JSONParser #necesario ?
from twilio.rest import Client
from rest_framework.views import APIView
from rest_framework.authtoken.models import Token
import re
from django.db.models import Count
from pathlib import Path
from django.db import transaction
from django.utils import timezone
from django.contrib.auth import get_user_model
import jwt
from rest_framework.permissions import AllowAny #necesario ?

from django.contrib.auth import authenticate
from rest_framework.decorators import api_view
from rest_framework.response import Response

# Busca donde importaste "Requerimientos" y agrega los otros dos
from .models import Requerimientos

# Desabilitado temporalmente
# def chat_view(request):
#     try:
#         html = render_to_string('chatBot.html')
#         return HttpResponse(html)
#     except Exception as e:
#         return HttpResponse(f"<h1>Error cargando plantilla</h1><p>{str(e)}</p>", status=500)

EMAIL_REGEX = r"[^@]+@[^@]+\.[^@]+"

def enviarCorreo(asunto=None, mensaje=None, destinatario=None, archivo=None):
    remitente = settings.EMAIL_HOST_USER
    if not destinatario or not isinstance(destinatario, list):
        raise ValueError("El destinatario debe ser una lista con correos válidos")
    
    template = get_template('enviarCorreo.html')
    contenido_html = template.render({'mensaje': mensaje})
    mensaje_texto = "Su denuncia ha sido registrada."

    try:
        correo = EmailMultiAlternatives(asunto, mensaje_texto, remitente, destinatario)
        correo.attach_alternative(contenido_html, 'text/html')
        if archivo:
            correo.attach_file(archivo)
        correo.send(fail_silently=False)
        print(f"✅ Correo enviado a {destinatario}")
        return True
    except SMTPException as error:
        print(f"❌ Error al enviar correo: {error}")
        return False

from .models import Requerimientos, Seguimientos, Respuestas, Denuncias, Solicitudes

@api_view(['GET'])
@permission_classes([AllowAny])
def detalle_requerimiento_publico(request, pk):
    try:
        # 1. Traer el requerimiento base
        req = Requerimientos.objects.get(pk=pk)
        
        # 2. Buscar datos específicos (Nombre y Municipio)
        nombre_tramite = "No especificado"
        municipio_nombre = "No especificado"
        descripcion = "Sin descripción"

        if req.tipo_requerimiento == 'Denuncia':
            # Usamos el related_name='denuncia' que definiste en tu modelo
            if hasattr(req, 'denuncia'):
                nombre_tramite = req.denuncia.nombre_denuncia
                municipio_nombre = req.denuncia.municipio.nombre_municipio
                descripcion = req.denuncia.descripcion_denuncia
        else:
            # Usamos el related_name='solicitud'
            if hasattr(req, 'solicitud'):
                nombre_tramite = req.solicitud.nombre_solicitud
                municipio_nombre = req.solicitud.municipio.nombre_municipio
                descripcion = req.solicitud.descripcion_solicitud

        # 3. Traer el último seguimiento y la respuesta final
        seguimiento_obj = Seguimientos.objects.filter(requerimiento=req).last()
        respuesta_obj = Respuestas.objects.filter(requerimiento=req).last()

        # 4. Construir respuesta
        return Response({
            "radicado": req.radicado,
            "tipo_requerimiento": req.tipo_requerimiento,
            "nombre_tramite": nombre_tramite,
            "estado": req.estado,
            "municipio": municipio_nombre,
            "descripcion": descripcion,
            
            # Datos del Seguimiento
            "seguimiento": {
                "descripcion": seguimiento_obj.descripcion_actualizacion,
                "fecha": seguimiento_obj.fecha_actualizacion,
                "archivo": request.build_absolute_uri(seguimiento_obj.archivo_actas.url) if seguimiento_obj.archivo_actas else None
            } if seguimiento_obj else None,

            # Datos de la Respuesta
            "respuesta": {
                "fecha": respuesta_obj.fecha_respuesta,
                "archivo": request.build_absolute_uri(respuesta_obj.archivo_respuesta.url) if respuesta_obj.archivo_respuesta else None
            } if respuesta_obj else None
        })

    except Requerimientos.DoesNotExist:
        return Response({"mensaje": "No encontrado"}, status=404)
    
# @api_view(['GET'])
# @permission_classes([AllowAny])
# def detalle_requerimiento_publico(request, pk):
#     try:
#         req = Requerimientos.objects.get(pk=pk)
        
#         # Intentamos buscar el último seguimiento y la respuesta
#         seguimiento = Seguimiento.objects.filter(requerimiento=req).last()
#         respuesta = Respuesta.objects.filter(requerimiento=req).last()

#         # Armamos el JSON con la estructura que el frontend espera
#         return Response({
#             "id": req.id,
#             "radicado": req.radicado,
#             "tipo_requerimiento": req.tipo_requerimiento,
#             "estado": req.estado,
#             "usuario_nombre": req.usuario.get_full_name(),
#             "municipio": req.municipio.nombre if req.municipio else "No especificado",
            
#             # Datos del seguimiento
#             "seguimiento": {
#                 "descripcion_actualizacion": seguimiento.descripcion_actualizacion,
#                 "fecha_actualizacion": seguimiento.fecha_actualizacion,
#                 "archivo_actas": request.build_absolute_uri(seguimiento.archivo_actas.url) if seguimiento.archivo_actas else None
#             } if seguimiento else None,

#             # Datos de la respuesta
#             "respuesta": {
#                 "fecha_respuesta": respuesta.fecha_respuesta,
#                 "archivo_respuesta": request.build_absolute_uri(respuesta.archivo_respuesta.url) if respuesta.archivo_respuesta else None
#             } if respuesta else None

#         })
#     except Requerimientos.DoesNotExist:
#         return Response({"mensaje": "No encontrado"}, status=404)

@csrf_exempt
def enviar_radicado(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Método no permitido'}, status=405)

    try:
        data = json.loads(request.body)
        correo = (data.get('correo') or "").strip().lower()
        radicado = data.get('radicado')

        if not radicado:
            return JsonResponse({'error': 'Radicado vacío'}, status=400)

        # Validación profesional
        # Quitar por que el anonimo solo recibe mensaje.
        if correo in ("", "anonimo") or not re.match(EMAIL_REGEX, correo):
            print(f"⚠ Usuario anónimo o correo inválido: {correo}")
            return JsonResponse({
                'success': True,
                'radicado': radicado,
                'mensaje': 'Denuncia creada. No se envió correo por ser anónimo o inválido.'
            }, status=200)

        asunto = "Confirmación de Denuncia Ambiental"
        mensaje = f"""
        Estimado/a ciudadano(a),<br><br>
        Su denuncia fue registrada exitosamente.<br>
        <b>Número de radicado:</b> {radicado}<br><br>
        Gracias por proteger el medio ambiente 🌿<br><br>
        — Equipo EcoDenuncias
        """

        enviado = enviarCorreo(asunto=asunto, mensaje=mensaje, destinatario=[correo])

        if not enviado:
            print(f"❌ No se pudo enviar correo a {correo}")
            return JsonResponse({
                'success': True,
                'radicado': radicado,
                'mensaje': 'Denuncia registrada, pero el correo no pudo enviarse. Revisa la configuración SMTP.'
            }, status=200)

        return JsonResponse({
            'success': True,
            'radicado': radicado,
            'mensaje': 'Correo enviado correctamente'
        }, status=200)

    except Exception as e:
        print(f"❌ ERROR GENERAL EN enviar_radicado(): {e}")
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=200)

def generar_password(longitud=12):
    caracteres = string.ascii_letters + string.digits + string.punctuation
    return ''.join(random.choice(caracteres) for _ in range(longitud))

@csrf_exempt
@require_POST
def recuperar_contraseña(request):
    try:
        body = json.loads(request.body)
        email = body.get("email")

        if not email:
            return JsonResponse({"success": False, "error": "Debe ingresar un correo electrónico"}, status=400)

        # Verificar si el usuario existe
        try:
            usuario = Usuarios.objects.get(email=email)
        except Usuarios.DoesNotExist:
            return JsonResponse({"success": False, "error": "No existe un usuario con ese correo."}, status=404)

        # Generar nueva contraseña
        nueva_password = generar_password()
        usuario.set_password(nueva_password)
        usuario.save()

        # Enviar correo
        asunto = "Restablecimiento de contraseña - EcoDenuncias"
        mensaje = f"""
        Hola {usuario.username},<br><br>
        Tu contraseña ha sido restablecida exitosamente.<br>
        Nueva contraseña: <b>{nueva_password}</b><br><br>
        Te recomendamos cambiarla al ingresar nuevamente al sistema.<br><br>
        <b>Equipo EcoDenuncias</b>
        """
        enviado = enviarCorreo(asunto, mensaje, [email])

        if enviado:
            return JsonResponse({"success": True, "mensaje": "Correo enviado correctamente"})
        else:   
            return JsonResponse({"success": False, "error": "No se pudo enviar el correo"}, status=500)

    except Exception as e:
        import traceback
        print("🔥 ERROR en recuperar_contraseña:", e)
        traceback.print_exc()
        return JsonResponse({"success": False, "error": str(e)}, status=500)

class LoginView(APIView): 
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        user = authenticate(username=username, password=password)
        
        if not user:
            return Response(
                {'error': 'Credenciales inválidas'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        django_login(request, user)

        token, _ = Token.objects.get_or_create(user=user)
                    
        tipo_usuario = "usuario"
        dependencia = None

        if JefeDependencias.objects.filter(usuario=user).exists():
            jefe = JefeDependencias.objects.get(usuario=user)
            tipo_usuario = "jefe"
            dependencia = {
                "id": jefe.dependencia.id,
                "nombre": jefe.dependencia.nombre_dependencia
            }

        elif Funcionarios.objects.filter(usuario=user).exists():
            funcionario = Funcionarios.objects.get(usuario=user)
            tipo_usuario = "funcionario"
            dependencia = {
                "id": funcionario.dependencia.id,
                "nombre": funcionario.dependencia.nombre_dependencia
            }
        
        elif Administradores.objects.filter(usuario=user).exists():
            tipo_usuario = "admin"

        return Response({
            'mensaje': 'Inicio de sesión exitoso',
            'token': token.key,  # 👈 Ahora Flutter recibirá este campo
            'usuario': {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "tipo": tipo_usuario,
                "dependencia": dependencia
                },
        }, status=status.HTTP_200_OK)

@ensure_csrf_cookie
def get_csrf_token(request):
    return JsonResponse({"detail": "CSRF cookie establecida"})
    
@csrf_exempt
def obtener_requerimiento_por_radicado(request):
    radicado = request.GET.get('radicado')

    if not radicado:
        return JsonResponse({'error': 'Debe proporcionar un número de radicado.'}, status=400)

    try:
        req = Requerimientos.objects.get(radicado=radicado)
    
        # VALIDAR DENUNCIA 
        denuncia = getattr(req, "denuncia", None)
        if denuncia is None:
            return JsonResponse(
                {'error': 'El requerimiento no tiene una denuncia asociada.'},
                status=404
            )

        # 🔹 OBTENER USUARIO DESDE REQUERIMIENTO
        usuario = req.usuario  # ESTA ES LA RELACIÓN CORRECTA

        # 🔹 FORMAR RESPUESTA
        data = {
            "radicado": req.radicado,
            "estado": req.estado,
            "denunciante": denuncia.nombre_denuncia,
            "descripcion": denuncia.descripcion_denuncia,
            "municipio": denuncia.municipio.nombre_municipio if denuncia.municipio else "",
            "fecha_creacion": denuncia.fecha_creacion.strftime("%d/%m/%Y %H:%M") if denuncia.fecha_creacion else "",
            "tipo_denuncia": req.tipo_requerimiento,
            "dias_abierta": getattr(req, "dias_abierta", 0),
            "fecha_expira": req.fecha_expira.strftime("%d/%m/%Y %H:%M") if getattr(req, "fecha_expira", None) else "",
            "ultima_actualizacion": req.ultima_actualizacion.strftime("%d/%m/%Y %H:%M") if getattr(req, "ultima_actualizacion", None) else "",
            "actividades": getattr(req, "actividades", "") #¿Se refiere a el seguimiento que le hizo un funcionario?
        }

        # 🔹 NOMBRE Y APELLIDO CORRECTO
        if usuario:
            data["usuario"] = {
                "first_name": usuario.first_name or "",
                "last_name": usuario.last_name or ""
            }
        else:
            # Si no existe usuario registrado, sacamos del nombre de la denuncia
            partes = denuncia.nombre_denuncia.split(" ", 1)
            data["usuario"] = {
                "first_name": partes[0],
                "last_name": partes[1] if len(partes) > 1 else ""
            }

        # 🔹 MULTIMEDIAS CON URL COMPLETA
        multimedias = []
        for m in denuncia.multimedias.all():
            archivo = getattr(m, "nombre_archivo", None)

            url = request.build_absolute_uri(archivo.url) if archivo else ""

            tipo = "Archivo"
            nombre = archivo.name.lower() if archivo else ""

            if nombre.endswith(('.jpg', '.jpeg', '.png', '.gif', '.webp')):
                tipo = "Imagen"
            elif nombre.endswith(('.mp4', '.mov', '.avi', '.mkv')):
                tipo = "Video"

            multimedias.append({
                "tipo": tipo,
                "url": url,
                "latitud": m.latitud,
                "longitud": m.longitud,
                "nombre": archivo.name.split("/")[-1] if archivo else "",
            })

        data["multimedias"] = multimedias

        return JsonResponse(data, status=200)

    except Requerimientos.DoesNotExist:
        return JsonResponse(
            {'error': 'No existe un requerimiento con ese radicado.'},
            status=404
        )

@api_view(["GET"])
def obtener_requerimiento(request):
    """
    Endpoint para obtener datos completos de un requerimiento por radicado.
    Totalmente compatible con Flutter.
    """
    radicado = request.GET.get("radicado")

    # VALIDACIÓN BÁSICA
    if not radicado:
        return Response(
            {"error": "Debe enviar el parámetro 'radicado'."},
            status=400
        )

    # OBTENER EL REQUERIMIENTO
    try:
        req = Requerimientos.objects.select_related("usuario").get(radicado=radicado)
    except Requerimientos.DoesNotExist:
        return Response({"error": "Radicado no encontrado."}, status=404)

    # OBTENER DENUNCIA ASOCIADA
    denuncia = Denuncias.objects.filter(requerimiento=req).first()

    # -------------
    # new
    # Verificar que no dañe nada o si funciona dejarlo
    multimedia_list = []
    if denuncia:
        multimedias = Multimedias.objects.filter(denuncia=denuncia)

        for m in multimedias:
            # Evita errores si el archivo no existe
            if not m.nombre_archivo:
                continue

            multimedia_list.append({
                "id": m.id,
                "tipo": m.multimedia,
                "nombre": m.nombre_archivo.name.split("/")[-1],
                "fecha_subida": (
                    m.fecha_subida.strftime("%d/%m/%Y %H:%M")
                    if hasattr(m, "fecha_subida") and m.fecha_subida
                    else ""
                )
            })
    # --------
    
    # CONSTRUIR RESPUESTA FINAL
    data = {
        # REQUERIMIENTO
        "radicado": req.radicado,
        "tipo_requerimiento": req.tipo_requerimiento,
        "estado": req.estado,
        "dias_abierto": getattr(req, "dias_abierta", 0),
        "fecha_expira": (
            req.fecha_expira.strftime("%d/%m/%Y %H:%M")
            if hasattr(req, "fecha_expira") and req.fecha_expira
            else ""
        ),
        "ultima_actualizacion": (
            req.ultima_actualizacion.strftime("%d/%m/%Y %H:%M")
            if hasattr(req, "ultima_actualizacion") and req.ultima_actualizacion
            else ""
        ),
        "actividades": getattr(req, "actividades", ""),

        # DENUNCIA
        "denuncia": {
            "nombre": denuncia.nombre_denuncia if denuncia else "",
            "descripcion": denuncia.descripcion_denuncia if denuncia else "",
            "fecha_creacion": (
                denuncia.fecha_creacion.strftime("%d/%m/%Y %H:%M")
                if denuncia and denuncia.fecha_creacion
                else ""
            ),
            "municipio": (
                denuncia.municipio.nombre_municipio
                if denuncia and denuncia.municipio
                else ""
            ),
        },
        
        # ------------
        # este es un fragmento del de arriba por revisar
        "multimedias": multimedia_list,
        # ------------
    }
    return Response(data, status=200)

def reverse_geocode_server(lat, lon):
    url = "https://nominatim.openstreetmap.org/reverse"
    params = {
        'lat': lat,
        'lon': lon,
        'format': 'jsonv2',
        'accept-language': 'es'
    }
    headers = {
        'User-Agent': 'EcoDenuncias/1.0 (soporte@ecoapp.com)'  # tu correo institucional o del proyecto
    }
    try:
        r = requests.get(url, params=params, headers=headers, timeout=10)
        r.raise_for_status()
        return r.json().get('display_name', '')
    except Exception as e:
        print(f"Error en reverse geocoding: {e}")
        return ""
    
def radicado(request):
    denuncias = Denuncias.objects.all()
    retorno = {"denuncias": denuncias}
    return render(request, "confirmacion.html", retorno)


# 🔹 Vista: Crear Denuncia
@csrf_exempt
def enviar_sms(numero_destino, mensaje):
    """
    Envía un mensaje de texto SMS usando Twilio.
    """
    try:
        client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        mensaje_enviado = client.messages.create(
            body=mensaje,
            from_=settings.TWILIO_PHONE_NUMBER,
            to=numero_destino
        )
        print(f"✅ SMS enviado correctamente. SID: {mensaje_enviado.sid}")
        return True
    except Exception as e:
        print(f"❌ Error al enviar SMS: {e}")
        return False

# 🟢 Vista para crear denuncias
# @csrf_exempt
# def crear_denuncia(request):
#     if request.method == 'GET':
#         municipios = list(Municipios.objects.values('id', 'nombre_municipio'))
#         denuncias = [{"nombre_denuncia": nombre} for nombre, _ in NOMBRE_DENUNCIA]
#         return JsonResponse({'municipios': municipios, 'denuncias': denuncias})

#     elif request.method == 'POST':
#         try:
#             with transaction.atomic():
#                 usuario = request.user if request.user.is_authenticated else None

#                 # 🔹 Datos del formulario
#                 nombre_denuncia = request.POST.get('nombre_denuncia')
#                 descripcion = request.POST.get('descripcion')
#                 municipio_id = request.POST.get('municipio')
#                 telefono = request.POST.get('telefono')
#                 lat = request.POST.get('latitud')
#                 lon = request.POST.get('longitud')
#                 archivo = request.FILES.get('archivo')
                
#                 # new
#                 from .models import Dependencias
#                 dependencia_automatica = Dependencias.objects.filter(
#                     tipos_denuncia__contains=[nombre_denuncia]
#                 ).first()

#                 # 🔹 Crear requerimiento con los datos detectados
#                 req = Requerimientos.objects.create(
#                     usuario=usuario, # Aquí ya se asigna el usuario automáticamente
#                     tipo_requerimiento='Denuncia',
#                     estado='Registrada',
#                     dependencia=dependencia_automatica # <--- ¡ESTO ES LO QUE FALTABA!
#                 )
                
#                 # ------------------
                
#                 # 🔹 Validaciones
#                 if not municipio_id or not nombre_denuncia:
#                     return JsonResponse({'success': False, 'error': 'Datos incompletos'}, status=400)

#                 municipio = Municipios.objects.get(id=municipio_id)

#                 # 🔹 Crear requerimiento (radicado)
#                 req = Requerimientos.objects.create(
#                     usuario=usuario,
#                     tipo_requerimiento='Denuncia',
#                     estado='Registrada' #Cambie el estado por el que estaba (Pendiente) si ocasiona error corregir
#                 )
                
#                 # 🔹 Crear denuncia asociada
#                 denuncia = Denuncias.objects.create(
#                     requerimiento=req,
#                     nombre_denuncia=nombre_denuncia,
#                     descripcion_denuncia=descripcion,
#                     municipio=municipio
#                 )
                
#                 # 🔹 Guardar archivo multimedia (si existe)
#                 if archivo:
#                     extension = Path(archivo.name).suffix.lower()
#                     print("📁 Archivo recibido:", archivo.name)
#                     print("📁 Extensión:", extension)

#                     if extension in ['.jpg', '.jpeg', '.png']:
#                         tipo = 'Imagen'
#                     elif extension in ['.mp4', '.mov', '.avi', '.mkv']:
#                         tipo = 'Video'
#                     else:
#                         tipo = 'Archivo'

#                     Multimedias.objects.create(
#                         denuncia=denuncia,
#                         multimedia=tipo,
#                         nombre_archivo=archivo,
#                         latitud=lat,
#                         longitud=lon
#                     )

#                 # ✉️ Enviar correo si contacto contiene “@”
#                 if '@' in telefono:
#                     asunto = "Confirmación de Denuncia Ambiental"
#                     mensaje = f"""
#                         Estimado/a usuario,
#                         <br><br>
#                         Su denuncia fue radicada exitosamente.<br>
#                         <b>Número de radicado:</b> {radicado}<br>
#                         <b>Tipo de denuncia:</b> {nombre_denuncia}<br><br>
#                         ¡Gracias por proteger el medio ambiente! 🌱
#                     """
#                     enviarCorreo(asunto=asunto, mensaje=mensaje, destinatario=[telefono])

#                 # 📱 Enviar SMS si es número de celular
#                 elif telefono.isdigit():
#                     enviar_sms(telefono, f"Su denuncia fue radicada. N° {radicado}")

#                 return JsonResponse({
#                     'success': True,
#                     'radicado': req.radicado,
#                     'mensaje': 'Denuncia creada correctamente y SMS enviado (si aplica)'
#                 })

#         except Municipios.DoesNotExist:
#             return JsonResponse({'success': False, 'error': 'Municipio no encontrado'}, status=404)

#         except Exception as e:
#             print("❌ Error al crear denuncia:", e)
#             return JsonResponse({'success': False, 'error': str(e)}, status=500)

#     else:
#         return JsonResponse({'error': 'Método no permitido'}, status=405)

# 1. Definimos el mapeo fuera de la función para que el código esté limpio
MAPEO_DEPENDENCIAS = {
    # Recursos Naturales Renovables
    'Deforestación': 'Recursos Naturales Renovables',
    'Contaminación': 'Recursos Naturales Renovables',
    'Minería ilegal': 'Recursos Naturales Renovables',
    'Otros Delitos': 'Recursos Naturales Renovables',
    'Tala ilegal': 'Recursos Naturales Renovables',
    
    # Proteccion de fuentes hidricas
    'Contaminación de fuentes de agua': 'Protección de Recursos Hidricos',
    'Desvio ilegal de causes': 'Protección de Recursos Hidricos',
    'Apropiacion ilicita de aguas': 'Protección de Recursos Hidricos',
    'Pesca ilegal': 'Protección de Recursos Hidricos',
    
    # Control y vigilancia ambiental
    'Caza furtiva': 'Control y Vigilancia Ambiental',
    'Tráfico de Especies': 'Control y Vigilancia Ambiental',
    'Introducion de especies invasoras': 'Control y Vigilancia Ambiental',
    'Emisiones atmosfericas toxicas': 'Control y Vigilancia Ambiental',
    'Contaminacion por ruido': 'Control y Vigilancia Ambiental',
    'Gestion inadecuda de residuos': 'Control y Vigilancia Ambiental',
}

@csrf_exempt
def crear_denuncia(request):
    if request.method == 'GET':
        municipios = list(Municipios.objects.values('id', 'nombre_municipio'))
        denuncias = [{"nombre_denuncia": nombre} for nombre, _ in NOMBRE_DENUNCIA]
        return JsonResponse({'municipios': municipios, 'denuncias': denuncias})

    elif request.method == 'POST':
        try:
            with transaction.atomic():
                # --- A. CAPTURA DE DATOS ---
                usuario = request.user if request.user.is_authenticated else None
                nombre_denuncia = request.POST.get('nombre_denuncia')
                descripcion = request.POST.get('descripcion')
                municipio_id = request.POST.get('municipio')
                telefono = request.POST.get('telefono')
                lat = request.POST.get('latitud')
                lon = request.POST.get('longitud')
                archivo = request.FILES.get('archivo')
                
                if not municipio_id or not nombre_denuncia:
                    return JsonResponse({'success': False, 'error': 'Datos incompletos'}, status=400)

                # --- B. LÓGICA DE ASIGNACIÓN AUTOMÁTICA ---
                # Buscamos el nombre de la dependencia en nuestro diccionario
                nombre_dep_objetivo = MAPEO_DEPENDENCIAS.get(nombre_denuncia)
                dependencia_obj = None
                
                if nombre_dep_objetivo:
                    # Buscamos el objeto real en la base de datos
                    dependencia_obj = Dependencias.objects.filter(nombre_dependencia=nombre_dep_objetivo).first()

                # --- C. CREACIÓN DEL REQUERIMIENTO (EL PADRE) ---
                municipio = Municipios.objects.get(id=municipio_id)
                
                req = Requerimientos.objects.create(
                    usuario=usuario,
                    tipo_requerimiento='Denuncia',
                    estado='Registrada',
                    dependencia=dependencia_obj # <--- Aquí queda vinculado automáticamente
                )
                
                # --- D. CREACIÓN DE LA DENUNCIA (EL HIJO) ---
                denuncia = Denuncias.objects.create(
                    requerimiento=req,
                    nombre_denuncia=nombre_denuncia,
                    descripcion_denuncia=descripcion,
                    municipio=municipio
                )
                
                # --- E. MULTIMEDIA ---
                if archivo:
                    extension = Path(archivo.name).suffix.lower()
                    tipo = 'Archivo'
                    if extension in ['.jpg', '.jpeg', '.png']: tipo = 'Imagen'
                    elif extension in ['.mp4', '.mov', '.avi', '.mkv']: tipo = 'Video'

                    Multimedias.objects.create(
                        denuncia=denuncia,
                        multimedia=tipo, 
                        nombre_archivo=archivo,
                        latitud=lat,
                        longitud=lon
                    )

                # --- F. NOTIFICACIONES ---
                radicado = req.radicado
                if telefono:
                    if '@' in telefono:
                        asunto = "Confirmación de Denuncia Ambiental"
                        mensaje = f"Su denuncia ha sido registrada. Radicado: <b>{radicado}</b>"
                        enviarCorreo(asunto=asunto, mensaje=mensaje, destinatario=[telefono])
                    elif telefono.isdigit():
                        enviar_sms(telefono, f"EcoDenuncias: Denuncia radicada. N° {radicado}")

                return JsonResponse({
                    'success': True,
                    'radicado': radicado,
                    'mensaje': 'Denuncia creada y asignada exitosamente'
                })

        except Exception as e:
            print(f"❌ Error crítico: {str(e)}")
            return JsonResponse({'success': False, 'error': str(e)}, status=500)
        
User = get_user_model()

def get_user_from_request(request):
    auth = request.headers.get('Authorization')

    if not auth or not auth.startswith('Bearer '):
        return None

    token = auth.split(' ')[1]

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=['HS256'])
        return User.objects.get(id=payload['user_id'])
    except Exception as e:
        print("❌ JWT error:", e)
        return None
    
def test_conexion(request):
    return JsonResponse({"mensaje": "Conexión exitosa ✅"})

# ¿Se refiere a agregarle el seguimiento a un requerimiento por un funcionario?
@csrf_exempt
def agregar_actividad(request, radicado):
    if request.method != "POST":
        return JsonResponse({'error': 'Método no permitido'}, status=405)

    try:
        body = json.loads(request.body.decode("utf-8"))
        actividad = body.get("actividad")

        if not actividad:
            return JsonResponse({'success': False, 'error': 'Debe enviar actividad'}, status=400)

        # Buscar el requerimiento (radicado)
        req = Requerimientos.objects.get(radicado=radicado)
        denuncia = Denuncias.objects.get(requerimiento=req)

        # Agregar actividad (separada por saltos de línea)
        if denuncia.actividades:
            denuncia.actividades += f"\n{actividad}"
        else:
            denuncia.actividades = actividad

        # Registrar última actualización
        denuncia.ultima_actualizacion = f"Actualizado por funcionario: {actividad}"
        denuncia.save()

        req.updated_at = timezone.now()
        req.save()

        return JsonResponse({
            'success': True,
            'mensaje': 'Actividad agregada correctamente',
            'actividades': denuncia.actividades.split("\n"),
            'ultima_actualizacion': denuncia.ultima_actualizacion
        })

    except Requerimientos.DoesNotExist:
        return JsonResponse({'success': False, 'error': 'Radicado no encontrado'}, status=404)

    except Exception as e:
        print("❌ Error al agregar actividad:", e)
        return JsonResponse({'success': False, 'error': str(e)}, status=500)

@csrf_exempt
def estadistica_municipios(request):
    """
    Retorna la cantidad de denuncias agrupadas por municipio
    ordenadas de mayor a menor.
    """
    try:
        datos = (
            Denuncias.objects
            .values('municipio__id', 'municipio__nombre_municipio')
            .annotate(total=Count('id'))
            .order_by('-total')
        )

        return JsonResponse({
            "success": True,
            "estadisticas": list(datos)
        })

    except Exception as e:
        return JsonResponse({
            "success": False,
            "error": str(e)
        }, status=500)

def listar_denuncias(request):
    try:
        # 🔹 Consultar con relaciones prefetch para rendimiento
        denuncias = (
            Denuncias.objects
            .select_related('requerimiento', 'municipio')
            .prefetch_related('multimedias')
            .all()
        )

        data = []
        for d in denuncias:
            # 🧩 Datos base
            radicado = d.requerimiento.radicado if d.requerimiento else "Sin radicado"
            estado = d.requerimiento.estado if d.requerimiento else "Desconocido"
            municipio_nombre = d.municipio.nombre_municipio if d.municipio else "Sin municipio"

            # 🖼️ Procesar los archivos multimedia asociados
            multimedias = []
            for m in d.multimedias.all():
                url_completa = ""
                tipo = "Archivo"  # valor por defecto

                # ✅ Obtener la URL absoluta del archivo si existe
                if getattr(m, "nombre_archivo", None) and hasattr(m.nombre_archivo, "url"):
                    url_relativa = m.nombre_archivo.url
                    url_completa = request.build_absolute_uri(url_relativa)

                    # 🔎 Detectar el tipo según extensión
                    nombre = url_relativa.lower()
                    if nombre.endswith(('.jpg', '.jpeg', '.png', '.gif', '.webp')):
                        tipo = "Imagen"
                    elif nombre.endswith(('.mp4', '.mov', '.avi', '.mkv')):
                        tipo = "Video"
                    else:
                        tipo = "Archivo"

                multimedias.append({
                    "tipo": tipo,
                    "url": url_completa,
                    "latitud": m.latitud,
                    "longitud": m.longitud
                })

            data.append({
                "id": d.id,
                "radicado": radicado,
                "tipo_denuncia": d.nombre_denuncia,
                "descripcion": d.descripcion_denuncia,
                "municipio": municipio_nombre,
                "fecha_creacion": d.fecha_creacion.strftime("%d/%m/%Y %H:%M") if d.fecha_creacion else "",
                "estado": estado,
                "multimedias": multimedias
            })

        return JsonResponse({"denuncias": data}, safe=False, status=200)

    except Exception as e:
        print("❌ Error en listar_denuncias:", e)
        return JsonResponse({"error": str(e)}, status=500)

from django.http import JsonResponse
from .models import Solicitudes

def listar_solicitudes(request):
    try:
        solicitudes = (
            Solicitudes.objects
            .select_related('requerimiento', 'municipio')
            .prefetch_related('multimedias')
            .all()
        )

        data = []
        for s in solicitudes:
            radicado = s.requerimiento.radicado if s.requerimiento else "Sin radicado"
            estado = s.requerimiento.estado if s.requerimiento else "Desconocido"
            municipio_nombre = s.municipio.nombre_municipio if s.municipio else "Sin municipio"

            multimedias = []
            for m in s.multimedias.all():
                url_completa = ""
                tipo = "Archivo"
                if getattr(m, "nombre_archivo", None) and hasattr(m.nombre_archivo, "url"):
                    url_relativa = m.nombre_archivo.url
                    url_completa = request.build_absolute_uri(url_relativa)
                    nombre = url_relativa.lower()
                    if nombre.endswith(('.jpg', '.jpeg', '.png', '.gif', '.webp')):
                        tipo = "Imagen"
                    elif nombre.endswith(('.mp4', '.mov', '.avi', '.mkv')):
                        tipo = "Video"

                multimedias.append({
                    "tipo": tipo,
                    "url": url_completa,
                    "latitud": m.latitud,
                    "longitud": m.longitud
                })

            data.append({
                "id": s.id,
                "radicado": radicado,
                "nombre_solicitud": s.nombre_solicitud,
                "descripcion": s.descripcion_solicitud, # Se envía como 'descripcion'
                "municipio": municipio_nombre,
                "fecha_creacion": s.fecha_creacion.strftime("%d/%m/%Y %H:%M") if s.fecha_creacion else "",
                "estado": estado,
                "multimedias": multimedias
            })

        return JsonResponse({"solicitudes": data}, safe=False, status=200)

    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

# def listar_solicitudes(request):
#     try:
#         # 🔹 Consultar solicitudes con sus relaciones
#         solicitudes = (
#             Solicitudes.objects
#             .select_related('requerimiento', 'municipio')
#             .prefetch_related('multimedias')  # Relación definida en tu modelo Multimedias
#             .all()
#         )

#         data = []
#         for s in solicitudes:
#             # 🧩 Datos base del requerimiento y municipio
#             radicado = s.requerimiento.radicado if s.requerimiento else "Sin radicado"
#             estado = s.requerimiento.estado if s.requerimiento else "Desconocido"
#             municipio_nombre = s.municipio.nombre_municipio if s.municipio else "Sin municipio"

#             # 🖼️ Procesar archivos multimedia asociados
#             multimedias = []
#             # Filtramos las multimedias que pertenecen a esta solicitud
#             for m in s.multimedias.all():
#                 url_completa = ""
#                 tipo = "Archivo"

#                 # ✅ Obtener URL absoluta
#                 if getattr(m, "nombre_archivo", None) and hasattr(m.nombre_archivo, "url"):
#                     url_relativa = m.nombre_archivo.url
#                     url_completa = request.build_absolute_uri(url_relativa)

#                     # 🔎 Detección de tipo por extensión
#                     nombre = url_relativa.lower()
#                     if nombre.endswith(('.jpg', '.jpeg', '.png', '.gif', '.webp')):
#                         tipo = "Imagen"
#                     elif nombre.endswith(('.mp4', '.mov', '.avi', '.mkv')):
#                         tipo = "Video"

#                 multimedias.append({
#                     "tipo": tipo,
#                     "url": url_completa,
#                     "latitud": m.latitud,
#                     "longitud": m.longitud
#                 })

#             # 📦 Armar el objeto final para cada solicitud
#             data.append({
#                 "id": s.id,
#                 "radicado": radicado,
#                 "nombre_solicitud": s.nombre_solicitud,
#                 "descripcion": s.descripcion_solicitud,
#                 "municipio": municipio_nombre,
#                 "fecha_creacion": s.fecha_creacion.strftime("%d/%m/%Y %H:%M") if s.fecha_creacion else "",
#                 "estado": estado,
#                 "multimedias": multimedias
#             })

#         return JsonResponse({"solicitudes": data}, safe=False, status=200)

#     except Exception as e:
#         print("❌ Error en listar_solicitudes:", e)
#         return JsonResponse({"error": str(e)}, status=500)

from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.views.decorators.csrf import csrf_exempt
from .models import Requerimientos # Asegúrate de que el nombre coincida

@api_view(['POST'])
@authentication_classes([]) # 👈 Esto anula la necesidad de Token/Sesión
@permission_classes([AllowAny]) # 👈 Esto permite acceso público
@csrf_exempt
def consultar_directo(request):
    try:
        # En DRF usamos request.data
        identificacion_input = request.data.get('identificacion')
        radicado_input = request.data.get('radicado')

        if not identificacion_input or not radicado_input:
            return Response({
                'ok': False, 
                'mensaje': 'Identificación y radicado son obligatorios'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Buscamos en el modelo Requerimientos usando el campo identificacion del modelo Usuarios
        req = Requerimientos.objects.filter(
            radicado=radicado_input,
            usuario__identificacion=identificacion_input
        ).first()

        if req:
            # Determinamos tipo para la ruta de React
            tipo = "denuncia" if req.tipo_requerimiento.lower() == "denuncia" else "solicitud"
            return Response({
                'ok': True,
                'id': req.id,
                'tipo': tipo
            }, status=status.HTTP_200_OK)
        
        return Response({
            'ok': False, 
            'mensaje': 'No se encontró el requerimiento con esos datos.'
        }, status=status.HTTP_404_NOT_FOUND)

    except Exception as e:
        return Response({'ok': False, 'mensaje': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
# Esto pude crar confusion con los estados asignados en los modelos
# si no sirve eliminar
def consultar_denuncia_por_id(request, id):
    denuncia = get_object_or_404(Denuncias, id=id)
    # Cuando se consulta, cambiamos el estado automáticamente
    if denuncia.requerimiento.estado == "Pendiente":
        denuncia.requerimiento.estado = "En Proceso"
        denuncia.requerimiento.save()
    return render(request, 'consultar_Denuncia.html', {'denuncia': denuncia})


# lo mismo
def actualizar_estado_denuncia(request, id):
    if request.method == 'POST':
        denuncia = get_object_or_404(Denuncias, id=id)
        nuevo_estado = request.POST.get('nuevo_estado', None)
        if nuevo_estado:
            denuncia.requerimiento.estado = nuevo_estado
            denuncia.requerimiento.save()
            return redirect('listarDenuncias')
        return JsonResponse({'error': 'No se envió nuevo estado'}, status=400)
    return JsonResponse({'error': 'Método no permitido'}, status=405)

# 
def crear_solicitud(request):
    """
    Vista para crear una nueva solicitud.
    Genera un radicado único y guarda la información en la base de datos.
    """
    if request.method == "POST":
        nombre = request.POST.get("nombre")
        descripcion = request.POST.get("descripcion")
        municipio = request.POST.get("municipio")
        

        # Generar radicado único con prefijo "S-"
        radicado = f"S-{uuid.uuid4().hex[:8].upper()}"

        # Crear registro en la base de datos
        nueva_solicitud = Requerimientos.objects.create(
            nombre_solicitud = nombre,
            tipo_requerimiento="Solicitud",
            estado="Registrada", #Cambie el estado por el que estaba (Pendiente) si ocasiona error corregir
            radicado=radicado,
            descripcion_solicitud=descripcion,
            id_Municipio=municipio,
        )

        # Puedes agregar estos campos en el modelo si los tienes (nombre, correo)
        # nueva_solicitud.nombre = nombre
        # nueva_solicitud.correo = correo
        nueva_solicitud.save()

        # Si se quiere responder con JSON (AJAX)
        if request.headers.get("x-requested-with") == "XMLHttpRequest":
            return JsonResponse({
                "mensaje": "Solicitud registrada correctamente",
                "radicado": radicado
            })

        # Si se quiere mostrar el HTML de confirmación
        return render(request, "confirmacion.html", {"radicado": radicado})

    # Si es GET → mostrar el formulario
    return render(request, "crear_solicitud.html")

