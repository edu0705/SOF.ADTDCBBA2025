import qrcode
import os
from io import BytesIO
from django.conf import settings
from django.contrib.staticfiles import finders
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape, letter
from reportlab.lib.units import cm, mm
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from reportlab.platypus import (
    SimpleDocTemplate,
    Table,
    TableStyle,
    Paragraph,
    Spacer,
    Image,
    HRFlowable,
    KeepTogether,
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT

# Definir tamaño de credencial estándar (CR80)
CREDENTIAL_SIZE = (85.60 * mm, 53.98 * mm)

# --- COLORES INSTITUCIONALES (PALETA 2025) ---
COLOR_PRIMARY = colors.HexColor("#0f172a")  # Azul Noche
COLOR_ACCENT = colors.HexColor("#fbbf24")  # Dorado
COLOR_GREY_BG = colors.HexColor("#f8fafc")  # Gris muy claro

# =========================================================================
# UTILIDADES GENERALES
# =========================================================================


def _generar_qr(data):
    """Genera imagen QR en memoria"""
    qr = qrcode.QRCode(version=1, box_size=10, border=1)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = BytesIO()
    img.save(buffer, format="PNG")
    buffer.seek(0)
    return ImageReader(buffer)


def get_logo_path():
    """Busca el logo en estáticos o local de forma robusta"""
    # Prioridad 1: Static Root (Producción)
    path = os.path.join(settings.STATIC_ROOT, "img", "logo.png")
    if os.path.exists(path):
        return path

    # Prioridad 2: Finders (Desarrollo)
    path = finders.find("img/logo.png")
    if path:
        return path

    # Prioridad 3: Ruta directa (Fallback)
    path = os.path.join(settings.BASE_DIR, "staticfiles", "img", "logo.png")
    return path if os.path.exists(path) else None


def _dibujar_firmas_canvas(c, width, competencia, y_position=85):
    """Dibuja las firmas usando Canvas (Para Diplomas/Credenciales)"""
    try:
        autoridades = competencia.firmas_reportes.filter(activo=True)
    except Exception:
        autoridades = []

    if autoridades:
        num = autoridades.count()
        espacio = width / (num + 1)
        for i, aut in enumerate(autoridades, 1):
            x = espacio * i
            # Dibujar imagen de firma si existe
            if aut.firma_imagen:
                try:
                    c.drawImage(
                        aut.firma_imagen.path,
                        x - 50,
                        y_position + 10,
                        width=100,
                        height=50,
                        mask="auto",
                        preserveAspectRatio=True,
                        anchor="s",
                    )
                except Exception:
                    pass

            # Línea y Texto
            c.setLineWidth(1)
            c.setStrokeColor(colors.black)
            c.line(x - 60, y_position, x + 60, y_position)
            c.setFillColor(colors.black)
            c.setFont("Helvetica-Bold", 10)
            c.drawCentredString(x, y_position - 15, aut.nombre.upper())
            c.setFont("Helvetica", 8)
            c.drawCentredString(x, y_position - 25, aut.cargo.upper())
    else:
        # Firmas por defecto si no hay configuración
        c.setLineWidth(1)
        c.line(width / 4 - 60, y_position, width / 4 + 60, y_position)
        c.line(3 * width / 4 - 60, y_position, 3 * width / 4 + 60, y_position)
        c.setFont("Helvetica", 10)
        c.drawCentredString(width / 4, y_position - 15, "PRESIDENTE")
        c.drawCentredString(3 * width / 4, y_position - 15, "DIRECTOR DE COMPETENCIA")


# =========================================================================
# 1. CONVOCATORIA OFICIAL (FORMATO DOCUMENTO)
# =========================================================================


def generar_convocatoria_pdf(buffer, competencia):
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=0.5 * cm,
        bottomMargin=2 * cm,
    )
    elements = []
    styles = getSampleStyleSheet()

    # Estilos
    s_header_title = ParagraphStyle(
        "HT", fontName="Helvetica-Bold", fontSize=14, textColor=colors.white, leading=16
    )
    s_header_sub = ParagraphStyle(
        "HS", fontName="Helvetica", fontSize=9, textColor=colors.lightgrey
    )
    s_titulo_doc = ParagraphStyle(
        "TD",
        fontName="Helvetica-Bold",
        fontSize=16,
        textColor=COLOR_PRIMARY,
        alignment=TA_CENTER,
        spaceAfter=10,
    )
    s_subtitulo_doc = ParagraphStyle(
        "SD",
        fontName="Helvetica-Bold",
        fontSize=12,
        textColor=colors.darkgrey,
        alignment=TA_CENTER,
        spaceAfter=20,
    )
    s_section = ParagraphStyle(
        "Sec",
        fontName="Helvetica-Bold",
        fontSize=11,
        textColor=colors.white,
        backColor=COLOR_PRIMARY,
        borderPadding=5,
        spaceBefore=15,
        spaceAfter=10,
        alignment=TA_LEFT,
    )
    s_normal = ParagraphStyle(
        "Norm",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=10,
        leading=14,
        alignment=TA_JUSTIFY,
        spaceAfter=6,
    )
    s_bold = ParagraphStyle("Bold", parent=s_normal, fontName="Helvetica-Bold")
    s_lista = ParagraphStyle("Lista", parent=s_normal, leftIndent=15, bulletIndent=0)
    s_firma_nom = ParagraphStyle(
        "FN", fontName="Helvetica-Bold", fontSize=10, alignment=TA_CENTER
    )
    s_firma_car = ParagraphStyle(
        "FC",
        fontName="Helvetica",
        fontSize=9,
        alignment=TA_CENTER,
        textColor=colors.grey,
    )

    # Header
    logo_path = get_logo_path()
    img_logo = (
        Image(logo_path, width=1.8 * cm, height=1.8 * cm) if logo_path else Spacer(1, 1)
    )

    header_text = [
        Paragraph("ASOCIACIÓN DEPARTAMENTAL DE TIRO DEPORTIVO", s_header_title),
        Paragraph("COCHABAMBA - BOLIVIA", s_header_sub),
        Paragraph(
            f"Convocatoria Oficial N° {competencia.numero_convocatoria or '___'}/{competencia.start_date.year}",
            s_header_sub,
        ),
    ]

    data_header = [[header_text, img_logo]]
    t_header = Table(data_header, colWidths=[13 * cm, 3 * cm])
    t_header.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), COLOR_PRIMARY),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("ALIGN", (1, 0), (1, 0), "RIGHT"),
                ("LEFTPADDING", (0, 0), (-1, -1), 15),
                ("RIGHTPADDING", (0, 0), (-1, -1), 15),
                ("TOPPADDING", (0, 0), (-1, -1), 15),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 15),
            ]
        )
    )
    elements.append(t_header)
    elements.append(Spacer(1, 20))

    # Título
    meses = [
        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre",
    ]
    fecha = competencia.start_date
    fecha_texto = f"Sábado {fecha.day} de {meses[fecha.month-1]} de {fecha.year}"

    elements.append(Paragraph(f"CAMPEONATO {competencia.type.upper()}", s_titulo_doc))
    elements.append(
        Paragraph(f"MODALIDAD: {competencia.name.upper()}", s_subtitulo_doc)
    )
    elements.append(
        HRFlowable(
            width="100%",
            thickness=1,
            color=colors.lightgrey,
            spaceBefore=5,
            spaceAfter=15,
        )
    )

    # Ficha Técnica
    poligono_nombre = (
        competencia.poligono.name if competencia.poligono else "A confirmar"
    )
    poligono_dir = competencia.poligono.address if competencia.poligono else "-"

    data_ficha = [
        [Paragraph("<b>FECHA:</b>", s_normal), Paragraph(fecha_texto, s_normal)],
        [Paragraph("<b>LUGAR:</b>", s_normal), Paragraph(poligono_dir, s_normal)],
        [Paragraph("<b>POLÍGONO:</b>", s_normal), Paragraph(poligono_nombre, s_normal)],
        [
            Paragraph("<b>APERTURA CÉREO:</b>", s_normal),
            Paragraph(competencia.hora_apertura.strftime("%H:%M"), s_normal),
        ],
        [
            Paragraph("<b>INICIO PRUEBA:</b>", s_normal),
            Paragraph(competencia.hora_competencia.strftime("%H:%M"), s_normal),
        ],
    ]

    t_ficha = Table(data_ficha, colWidths=[4 * cm, 12 * cm])
    t_ficha.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LINEBEFORE", (1, 0), (1, -1), 1, colors.lightgrey),
                ("LEFTPADDING", (1, 0), (1, -1), 10),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    elements.append(t_ficha)
    elements.append(Spacer(1, 15))

    # Introducción
    elements.append(Paragraph("PRESENTACIÓN", s_section))
    texto_intro = """
    La Asociación Departamental de Tiro Deportivo de Cochabamba convoca a todos los clubes afiliados 
    y deportistas invitados a participar en el presente evento deportivo, el cual se regirá estrictamente 
    bajo los reglamentos vigentes de la Federación y normativas ISSF.
    """
    elements.append(Paragraph(texto_intro, s_normal))

    # Costos
    elements.append(Paragraph("INSCRIPCIONES Y COSTOS", s_section))

    costo_base = f"Bs. {competencia.costo_inscripcion_base:.2f}"
    banco = (
        competencia.banco_info if competencia.banco_info else "Coordinar en secretaría."
    )

    puntos = [
        f"El costo de inscripción por deportista es de <b>{costo_base}</b>.",
        f"<b>Método de Pago:</b> {banco}.",
    ]
    if competencia.costo_limite_global and competencia.costo_limite_global > 0:
        puntos.append(
            f"<b>BENEFICIO ESPECIAL:</b> El costo máximo por deportista será de <b>Bs. {competencia.costo_limite_global:.2f}</b>, sin importar la cantidad de categorías inscritas."
        )

    for p in puntos:
        elements.append(Paragraph(f"• {p}", s_lista))

    elements.append(Spacer(1, 10))

    # Categorías
    elements.append(Paragraph("CATEGORÍAS HABILITADAS", s_section))

    # Query directa para evitar problemas de importación circular
    # Asumimos que competencia.categoriacompetencia_set funciona
    cats = competencia.categoriacompetencia_set.all().select_related(
        "categoria", "categoria__modalidad"
    )

    if cats.exists():
        data_cats = [
            [
                Paragraph("<b>MODALIDAD</b>", s_bold),
                Paragraph("<b>CATEGORÍA</b>", s_bold),
                Paragraph("<b>COSTO EXTRA</b>", s_bold),
            ]
        ]
        for cc in cats:
            costo_str = f"+ Bs. {cc.costo:.2f}" if cc.costo > 0 else "Incluido"
            data_cats.append(
                [
                    Paragraph(cc.categoria.modalidad.name, s_normal),
                    Paragraph(cc.categoria.name, s_normal),
                    Paragraph(costo_str, s_normal),
                ]
            )

        t_cats = Table(data_cats, colWidths=[6 * cm, 7 * cm, 3 * cm])
        t_cats.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.lightgrey),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, COLOR_GREY_BG]),
                ]
            )
        )
        elements.append(t_cats)
    else:
        elements.append(
            Paragraph(
                "Todas las categorías habilitadas según reglamento general.", s_normal
            )
        )

    elements.append(Spacer(1, 15))

    # Firmas
    elements.append(Spacer(1, 2.5 * cm))

    try:
        autoridades = competencia.firmas_reportes.filter(activo=True)
    except Exception:
        autoridades = []

    if autoridades:
        row_imgs = []
        row_names = []
        row_cargos = []

        for aut in autoridades:
            if aut.firma_imagen:
                try:
                    img = Image(aut.firma_imagen.path, width=3.5 * cm, height=1.5 * cm)
                    row_imgs.append(img)
                except Exception:
                    row_imgs.append(Spacer(1, 1.5 * cm))
            else:
                row_imgs.append(Spacer(1, 1.5 * cm))

            row_names.append(Paragraph(aut.nombre.upper(), s_firma_nom))
            row_cargos.append(Paragraph(aut.cargo.upper(), s_firma_car))

        ancho_firma = 16 * cm / len(autoridades)
        t_firmas = Table(
            [row_imgs, row_names, row_cargos],
            colWidths=[ancho_firma] * len(autoridades),
        )
        t_firmas.setStyle(
            TableStyle(
                [
                    ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                    ("VALIGN", (0, 0), (-1, -1), "BOTTOM"),
                    ("LINEABOVE", (0, 1), (-1, 1), 1, colors.black),
                ]
            )
        )
        elements.append(KeepTogether(t_firmas))
    else:
        elements.append(
            Paragraph(
                "LA DIRECTIVA",
                ParagraphStyle(
                    "CenterBold",
                    parent=s_normal,
                    alignment=TA_CENTER,
                    fontName="Helvetica-Bold",
                ),
            )
        )

    doc.build(elements)


# =========================================================================
# 2. DIPLOMA DE HONOR (DISEÑO GRÁFICO)
# =========================================================================


def generar_diploma_pdf(buffer, resultado, lugar=1):
    c = canvas.Canvas(buffer, pagesize=landscape(A4))
    width, height = landscape(A4)

    color_marco = colors.gold
    if lugar == 2:
        color_marco = colors.silver
    elif lugar == 3:
        color_marco = colors.HexColor("#cd7f32")

    c.setStrokeColor(color_marco)
    c.setLineWidth(10)
    c.rect(20, 20, width - 40, height - 40)
    c.setStrokeColor(COLOR_PRIMARY)
    c.setLineWidth(2)
    c.rect(30, 30, width - 60, height - 60)

    logo = get_logo_path()
    if logo:
        try:
            c.drawImage(logo, width / 2 - 40, height - 110, 80, 80, mask="auto")
        except Exception:
            pass

    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 18)
    c.drawCentredString(
        width / 2, height - 130, "ASOCIACIÓN DEPARTAMENTAL DE TIRO DEPORTIVO"
    )
    c.setFont("Helvetica", 14)
    c.drawCentredString(width / 2, height - 150, "COCHABAMBA - BOLIVIA")

    c.setFont("Helvetica-Bold", 40)
    c.setFillColor(COLOR_PRIMARY)
    c.drawCentredString(width / 2, height - 230, "DIPLOMA DE HONOR")

    c.setFillColor(color_marco)
    c.setFont("Helvetica-Bold", 20)
    c.drawCentredString(width / 2, height - 265, f"• {lugar}° LUGAR •")

    c.setFillColor(colors.black)
    c.setFont("Helvetica", 16)
    c.drawCentredString(
        width / 2, height - 300, "Se otorga el presente reconocimiento a:"
    )

    nombre = f"{resultado.inscripcion.deportista.first_name} {resultado.inscripcion.deportista.apellido_paterno}"
    c.setFillColor(COLOR_PRIMARY)
    c.setFont("Times-BoldItalic", 36)
    c.drawCentredString(width / 2, height - 350, nombre.upper())

    c.setFillColor(colors.black)
    c.setFont("Helvetica", 16)
    participacion = resultado.inscripcion.participaciones.first()
    detalles = f"Modalidad: {participacion.modalidad.name if participacion else '-'}  |  Categoría: {participacion.categoria.name if participacion else '-'}"

    c.drawCentredString(width / 2, height - 390, detalles)
    c.setFont("Helvetica-Bold", 18)
    c.drawCentredString(
        width / 2, height - 420, f"Evento: {resultado.inscripcion.competencia.name}"
    )

    fecha = resultado.inscripcion.competencia.start_date
    c.setFont("Helvetica", 12)
    c.drawCentredString(width / 2, 120, f"Cochabamba, {fecha.strftime('%d/%m/%Y')}")

    _dibujar_firmas_canvas(c, width, resultado.inscripcion.competencia, y_position=80)

    qr_data = f"VALIDO:{resultado.codigo_verificacion}\nLUGAR:{lugar}\n{nombre}"
    c.drawImage(_generar_qr(qr_data), 45, 45, 3 * cm, 3 * cm)

    c.showPage()
    c.save()


# =========================================================================
# 3. OTROS CERTIFICADOS
# =========================================================================


def generar_certificado_record(buffer, record):
    c = canvas.Canvas(buffer, pagesize=landscape(A4))
    width, height = landscape(A4)

    c.setStrokeColor(COLOR_PRIMARY)
    c.setLineWidth(12)
    c.rect(20, 20, width - 40, height - 40)

    logo = get_logo_path()
    if logo:
        try:
            c.drawImage(logo, width / 2 - 50, height - 120, 100, 100, mask="auto")
        except Exception:
            pass

    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 42)
    c.drawCentredString(width / 2, height - 200, "NUEVO RÉCORD DEPARTAMENTAL")

    c.setFillColor(COLOR_ACCENT)
    c.setFont("Helvetica-Bold", 24)
    c.drawCentredString(width / 2, height - 240, "★ ★ ★")

    dep = record.deportista
    c.setFillColor(COLOR_PRIMARY)
    c.setFont("Times-BoldItalic", 40)
    c.drawCentredString(
        width / 2, height - 300, f"{dep.first_name} {dep.apellido_paterno}".upper()
    )

    c.setFillColor(colors.black)
    c.setFont("Helvetica", 20)
    c.drawCentredString(
        width / 2,
        height - 350,
        f"Modalidad: {record.modalidad.name}  -  Puntaje: {record.puntaje}",
    )
    c.setFont("Helvetica-Oblique", 16)
    c.drawCentredString(
        width / 2, height - 380, f"Fecha: {record.fecha_registro.strftime('%d/%m/%Y')}"
    )

    _dibujar_firmas_canvas(c, width, record.competencia, y_position=100)
    c.showPage()
    c.save()


def generar_certificado_club(buffer, club_nombre, total_oros, competencia):
    c = canvas.Canvas(buffer, pagesize=landscape(A4))
    width, height = landscape(A4)

    c.setStrokeColor(colors.gold)
    c.setLineWidth(15)
    c.rect(20, 20, width - 40, height - 40)

    c.setFont("Helvetica-Bold", 48)
    c.setFillColor(colors.darkgoldenrod)
    c.drawCentredString(width / 2, height - 180, "CLUB CAMPEÓN")

    c.setFont("Helvetica-Bold", 55)
    c.setFillColor(colors.black)
    c.drawCentredString(width / 2, height - 280, club_nombre.upper())

    c.setFont("Helvetica", 24)
    c.drawCentredString(
        width / 2,
        height - 360,
        f"Por obtener el mayor número de medallas de ORO ({total_oros})",
    )
    c.drawCentredString(
        width / 2, height - 400, f'en el campeonato "{competencia.name}"'
    )

    _dibujar_firmas_canvas(c, width, competencia, y_position=100)
    c.showPage()
    c.save()


def generar_credencial_pdf(buffer, deportista):
    c = canvas.Canvas(buffer, pagesize=CREDENTIAL_SIZE)
    width, height = CREDENTIAL_SIZE
    color_barra = COLOR_PRIMARY
    if deportista.tipo_modalidad == "FUEGO":
        color_barra = colors.darkred
    elif deportista.tipo_modalidad == "MIXTA":
        color_barra = colors.purple

    c.setFillColor(color_barra)
    c.rect(0, height - 12 * mm, width, 12 * mm, fill=1, stroke=0)

    logo_path = get_logo_path()
    if logo_path:
        try:
            c.drawImage(
                logo_path,
                2 * mm,
                height - 10 * mm,
                width=8 * mm,
                height=8 * mm,
                mask="auto",
            )
        except Exception:
            pass

    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 9)
    c.drawCentredString(
        width / 2 + 4 * mm, height - 5 * mm, "ASOCIACIÓN DEPTAL. DE TIRO DEPORTIVO"
    )

    foto_x, foto_y, foto_w, foto_h = 4 * mm, 15 * mm, 22 * mm, 25 * mm
    c.setStrokeColor(colors.black)
    c.setLineWidth(0.5)
    c.rect(foto_x, foto_y, foto_w, foto_h)
    if deportista.foto:
        try:
            c.drawImage(
                deportista.foto.path,
                foto_x,
                foto_y,
                width=foto_w,
                height=foto_h,
                preserveAspectRatio=True,
                anchor="c",
            )
        except Exception:
            pass

    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(
        30 * mm,
        height - 20 * mm,
        f"{deportista.first_name} {deportista.apellido_paterno}".upper(),
    )
    c.setFont("Helvetica", 8)
    c.drawString(30 * mm, height - 26 * mm, f"CI: {deportista.ci}")

    vence = "-"
    if (
        hasattr(deportista, "fecha_vencimiento_credencial")
        and deportista.fecha_vencimiento_credencial
    ):
        vence = deportista.fecha_vencimiento_credencial.strftime("%d/%m/%Y")

    c.drawImage(
        _generar_qr(f"CI:{deportista.ci}|V:{vence}"),
        width - 20 * mm,
        15 * mm,
        16 * mm,
        16 * mm,
    )

    c.showPage()
    c.save()


# =========================================================================
# 4. RECIBO DE PAGO (TABLAS DE PAGO)
# =========================================================================


def generar_recibo_pdf(buffer, inscripcion):
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )
    elements = []
    styles = getSampleStyleSheet()

    elements.append(
        Paragraph(f"RECIBO DE INSCRIPCIÓN #{inscripcion.id}", styles["Title"])
    )
    elements.append(Spacer(1, 10))

    data = [
        ["Fecha:", inscripcion.competencia.start_date.strftime("%d/%m/%Y")],
        [
            "Deportista:",
            f"{inscripcion.deportista.first_name} {inscripcion.deportista.apellido_paterno}",
        ],
        ["Club:", inscripcion.club.name],
        ["Competencia:", inscripcion.competencia.name],
    ]
    t = Table(data, colWidths=[4 * cm, 10 * cm])
    t.setStyle(
        TableStyle(
            [
                ("ALIGN", (0, 0), (-1, -1), "LEFT"),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
            ]
        )
    )
    elements.append(t)
    elements.append(Spacer(1, 20))

    # Detalle económico
    data_pagos = [["Concepto", "Monto (Bs.)"]]
    data_pagos.append(
        ["Inscripción Base", f"{inscripcion.competencia.costo_inscripcion_base:.2f}"]
    )

    for part in inscripcion.participaciones.all():
        costo = part.costo_cobrado if part.costo_cobrado else 0
        if costo > 0:
            cat_name = part.categoria.name if part.categoria else "Sin Categoría"
            mod_name = part.modalidad.name if part.modalidad else "Sin Modalidad"
            data_pagos.append(
                [f"Categoría: {cat_name} ({mod_name})", f"Bs. {costo:.2f}"]
            )

    data_pagos.append(["TOTAL PAGADO", f"{inscripcion.monto_pagado:.2f}"])

    t_pagos = Table(data_pagos, colWidths=[10 * cm, 4 * cm])
    t_pagos.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.lightgrey),
                ("GRID", (0, 0), (-1, -1), 1, colors.black),
                ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
            ]
        )
    )
    elements.append(t_pagos)

    # Pie de página simple
    elements.append(Spacer(1, 40))
    elements.append(
        Paragraph(
            "Documento generado automáticamente por el sistema ADTCBBA.",
            styles["Italic"],
        )
    )

    doc.build(elements)


# =========================================================================
# 5. RANKING DE COMPETENCIA
# =========================================================================


def generar_pdf_ranking(buffer, competencia, data):
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    elements = []
    styles = getSampleStyleSheet()

    elements.append(Paragraph("RESULTADOS OFICIALES", styles["Title"]))
    elements.append(Paragraph(competencia.name, styles["Heading2"]))
    elements.append(Spacer(1, 20))

    # Recorre el diccionario de datos
    for modalidad_name, resultados in data.items():
        elements.append(Paragraph(modalidad_name, styles["Heading3"]))

        table_data = [["#", "Atleta", "Club", "Puntaje"]]
        for res in resultados:
            table_data.append(
                [
                    str(res.get("puesto", "-")),
                    res.get("atleta", "Unknown"),
                    res.get("club", "-"),
                    str(res.get("puntaje", 0)),
                ]
            )

        t = Table(table_data, colWidths=[1 * cm, 8 * cm, 5 * cm, 3 * cm])
        t.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), COLOR_PRIMARY),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                    ("ALIGN", (3, 0), (3, -1), "CENTER"),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, COLOR_GREY_BG]),
                ]
            )
        )
        elements.append(t)
        elements.append(Spacer(1, 15))

    doc.build(elements)


# =========================================================================
# 6. REPORTE TRIMESTRAL (PLACEHOLDER FUNCIONAL)
# =========================================================================


def generar_reporte_trimestral_pdf(buffer, data, year, quarter):
    """
    Genera un reporte administrativo básico.
    Se puede expandir con gráficos de ReportLab si se requiere.
    """
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()
    elements = []

    elements.append(Paragraph(f"REPORTE TRIMESTRAL {quarter}/{year}", styles["Title"]))
    elements.append(Spacer(1, 20))

    # Datos de ejemplo o reales
    if data:
        elements.append(
            Paragraph(
                f"Total Competencias: {data.get('total_competencias', 0)}",
                styles["Normal"],
            )
        )
        elements.append(
            Paragraph(
                f"Ingresos Totales: Bs. {data.get('ingresos_totales', 0)}",
                styles["Normal"],
            )
        )
    else:
        elements.append(
            Paragraph("No hay datos disponibles para este periodo.", styles["Normal"])
        )

    doc.build(elements)
