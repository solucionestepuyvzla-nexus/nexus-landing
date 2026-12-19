# -*- coding: utf-8 -*-
"""
Script generador del documento oficial de Word (.docx)
Propuesta Comercial Ejecutiva & Dossier de Modernización Fiduciaria
Ecosistema SaaS: TEPUY CONDO NEXUS
Dirigido a: Juntas de Condominio y Administradores de Inmuebles
"""

import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, hex_color):
    """Aplica color de fondo a una celda de tabla."""
    tcPr = cell._element.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=140, bottom=140, left=180, right=180):
    """Aplica márgenes internos (padding) a una celda en dxa (1 pt = 20 dxa)."""
    tcPr = cell._element.get_or_add_tcPr()
    tcMar = parse_xml(
        f'<w:tcMar {nsdecls("w")}>'
        f'<w:top w:w="{top}" w:type="dxa"/>'
        f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
        f'<w:left w:w="{left}" w:type="dxa"/>'
        f'<w:right w:w="{right}" w:type="dxa"/>'
        f'</w:tcMar>'
    )
    tcPr.append(tcMar)

def set_table_borders(table, color="D1D5DB", sz="4", val="single"):
    """Aplica bordes suaves y elegantes a la tabla."""
    tblPr = table._element.xpath('w:tblPr')
    if tblPr:
        borders = parse_xml(
            f'<w:tblBorders {nsdecls("w")}>'
            f'<w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:insideV w:val="none"/>'
            f'<w:left w:val="none"/>'
            f'<w:right w:val="none"/>'
            f'</w:tblBorders>'
        )
        tblPr[0].append(borders)

def add_callout(doc, text_bold, text_body, border_color="1E40AF", bg_color="F0F4F8"):
    """Crea una caja destacada (callout) de estilo ejecutivo."""
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.5)
    set_cell_background(cell, bg_color)
    set_cell_margins(cell, top=160, bottom=160, left=220, right=200)
    
    tcPr = cell._element.get_or_add_tcPr()
    borders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:left w:val="single" w:sz="24" w:space="0" w:color="{border_color}"/>'
        f'<w:top w:val="none"/>'
        f'<w:right w:val="none"/>'
        f'<w:bottom w:val="none"/>'
        f'</w:tcBorders>'
    )
    tcPr.append(borders)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.15
    
    r_bold = p.add_run(text_bold + " ")
    r_bold.font.name = "Calibri"
    r_bold.font.size = Pt(10)
    r_bold.font.bold = True
    r_bold.font.color.rgb = RGBColor(0x1E, 0x40, 0xAF)
    
    r_body = p.add_run(text_body)
    r_body.font.name = "Calibri"
    r_body.font.size = Pt(10)
    r_body.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)
    
    p_spacer = doc.add_paragraph()
    p_spacer.paragraph_format.space_before = Pt(0)
    p_spacer.paragraph_format.space_after = Pt(4)

def build_sales_document():
    doc = Document()
    
    # -------------------------------------------------------------
    # CONFIGURACIÓN DE PÁGINA (A4, MÁRGENES EJECUTIVOS)
    # -------------------------------------------------------------
    for section in doc.sections:
        section.page_width = Inches(8.5)
        section.page_height = Inches(11.0)
        section.top_margin = Inches(0.8)
        section.bottom_margin = Inches(0.8)
        section.left_margin = Inches(0.9)
        section.right_margin = Inches(0.9)
        
        # Encabezado sutil
        header = section.header
        p_hdr = header.paragraphs[0]
        p_hdr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        r_hdr = p_hdr.add_run("TEPUY CONDO NEXUS | Propuesta Comercial y Dossier Fiduciario B2B")
        r_hdr.font.name = "Calibri"
        r_hdr.font.size = Pt(8.5)
        r_hdr.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)
        
        # Pie de página con folio y confidencialidad
        footer = section.footer
        p_ftr = footer.paragraphs[0]
        p_ftr.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r_ftr = p_ftr.add_run("Documento Oficial Confidencial — condominios.tepuynexus.com — Dirección General: Alfredo R. Martínez")
        r_ftr.font.name = "Calibri"
        r_ftr.font.size = Pt(8.5)
        r_ftr.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)

    # -------------------------------------------------------------
    # ENCABEZADO INSTITUCIONAL
    # -------------------------------------------------------------
    p_brand = doc.add_paragraph()
    p_brand.paragraph_format.space_before = Pt(0)
    p_brand.paragraph_format.space_after = Pt(2)
    r_brand = p_brand.add_run("TEPUY CONDO NEXUS — DIVISIÓN CORPORATIVA B2B")
    r_brand.font.name = "Calibri"
    r_brand.font.size = Pt(11)
    r_brand.font.bold = True
    r_brand.font.color.rgb = RGBColor(0x25, 0x63, 0xEB)  # Azul Zafiro Bancario
    
    p_title = doc.add_paragraph()
    p_title.paragraph_format.space_before = Pt(0)
    p_title.paragraph_format.space_after = Pt(4)
    r_title = p_title.add_run("PROPUESTA COMERCIAL EJECUTIVA & DOSSIER DE MODERNIZACIÓN FIDUCIARIA")
    r_title.font.name = "Calibri"
    r_title.font.size = Pt(20)
    r_title.font.bold = True
    r_title.font.color.rgb = RGBColor(0x0B, 0x0F, 0x17)  # Obsidiana
    
    p_sub = doc.add_paragraph()
    p_sub.paragraph_format.space_before = Pt(0)
    p_sub.paragraph_format.space_after = Pt(12)
    r_sub = p_sub.add_run("Plataforma SaaS de Gobierno Inmobiliario, Conciliación Multi-Moneda y App Móvil con 'Modo Senior'")
    r_sub.font.name = "Calibri"
    r_sub.font.size = Pt(12)
    r_sub.font.color.rgb = RGBColor(0x47, 0x55, 0x69)

    # -------------------------------------------------------------
    # TABLA DE METADATOS EJECUTIVOS
    # -------------------------------------------------------------
    tbl_meta = doc.add_table(rows=4, cols=2)
    tbl_meta.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl_meta, color="E2E8F0", sz="4")
    
    meta_data = [
        ("DIRIGIDO A:", "Junta de Condominio / Administrador General de Inmuebles"),
        ("DE:", "TEPUY CONDO NEXUS (Alfredo R. Martínez, CEO & Arquitecto Fiduciario)"),
        ("PLATAFORMA WEB:", "https://condominios.tepuynexus.com (Desplegada en Vercel Edge & Cloudflare)"),
        ("ALCANCE DEL SERVICIO:", "Portal Web Administrativo, App Móvil 'Modo Senior', API & Cúmulo de Base de Datos")
    ]
    
    col_widths = [Inches(2.0), Inches(4.7)]
    for i, (k, v) in enumerate(meta_data):
        row = tbl_meta.rows[i]
        
        c0 = row.cells[0]
        c0.width = col_widths[0]
        set_cell_background(c0, "F8FAFC")
        set_cell_margins(c0, top=80, bottom=80, left=120, right=100)
        p0 = c0.paragraphs[0]
        p0.paragraph_format.space_before = Pt(1)
        p0.paragraph_format.space_after = Pt(1)
        r0 = p0.add_run(k)
        r0.font.name = "Calibri"
        r0.font.size = Pt(9.5)
        r0.font.bold = True
        r0.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)
        
        c1 = row.cells[1]
        c1.width = col_widths[1]
        set_cell_background(c1, "FFFFFF")
        set_cell_margins(c1, top=80, bottom=80, left=120, right=100)
        p1 = c1.paragraphs[0]
        p1.paragraph_format.space_before = Pt(1)
        p1.paragraph_format.space_after = Pt(1)
        r1 = p1.add_run(v)
        r1.font.name = "Calibri"
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = RGBColor(0x33, 0x41, 0x55)

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # -------------------------------------------------------------
    # 1. RESUMEN EJECUTIVO: EL DESAFÍO Y LA SOLUCIÓN
    # -------------------------------------------------------------
    p_h1 = doc.add_paragraph()
    p_h1.paragraph_format.space_before = Pt(12)
    p_h1.paragraph_format.space_after = Pt(4)
    r_h1 = p_h1.add_run("1. RESUMEN EJECUTIVO: EL DILEMA INMOBILIARIO Y LA SOLUCIÓN FIDUCIARIA")
    r_h1.font.name = "Calibri"
    r_h1.font.size = Pt(14)
    r_h1.font.bold = True
    r_h1.font.color.rgb = RGBColor(0x0B, 0x0F, 0x17)
    
    p_intro = doc.add_paragraph()
    p_intro.paragraph_format.line_spacing = 1.15
    p_intro.paragraph_format.space_after = Pt(8)
    p_intro.add_run(
        "La gestión de condominios moderna exige un estándar superior al simple envío de correos o recibos impresos. "
        "Hoy en día, las Juntas de Condominio y los Administradores enfrentan cuatro fricciones críticas que deterioran "
        "la convivencia y amenazan la estabilidad financiera del edificio:\n\n"
        "• Pérdida cambiaria y desajustes en cobros: La coexistencia de pagos en divisas (USD, EUR) y moneda local con tasas fluctuantes "
        "genera discrepancias matemáticas y sospechas infundadas entre vecinos.\n"
        "• Morosidad por falta de información inmediata: Los propietarios retrasan sus cuotas cuando no tienen visibilidad "
        "instantánea de su saldo deudor ni un canal expedito para notificar transferencias desde su celular.\n"
        "• Rechazo de la tecnología por parte de adultos mayores: Las aplicaciones genéricas están diseñadas para usuarios jóvenes, "
        "con letras diminutas y menús complejos que provocan que los propietarios senior las ignoren.\n"
        "• Caos operativo en chats de mensajería: Averías urgentes (bombas, ascensores, fugas) y comunicados oficiales se pierden "
        "en grupos informales de WhatsApp, sin trazabilidad ni rendición de cuentas formal."
    )
    
    add_callout(
        doc,
        "LA PROMESA TEPUY CONDO NEXUS:",
        "No somos un software genérico de cobranzas; somos una plataforma fiduciaria de gobierno inmobiliario concebida bajo los "
        "estándares de la banca privada suiza. Blindamos legal y contablemente a la Junta de Condominio, ahorramos más de 25 horas "
        "mensuales de trabajo manual al Administrador y ofrecemos a los residentes una experiencia móvil accesible, clara y digna."
    )

    # -------------------------------------------------------------
    # 2. QUÉ ABARCA Y CUBRE EL SISTEMA (LOS 3 PILARES OPERACIONALES)
    # -------------------------------------------------------------
    p_h2 = doc.add_paragraph()
    p_h2.paragraph_format.space_before = Pt(12)
    p_h2.paragraph_format.space_after = Pt(4)
    r_h2 = p_h2.add_run("2. ALCANCE FUNCIONAL: LOS 3 PILARES DEL ECOSISTEMA")
    r_h2.font.name = "Calibri"
    r_h2.font.size = Pt(14)
    r_h2.font.bold = True
    r_h2.font.color.rgb = RGBColor(0x0B, 0x0F, 0x17)

    # Pilar 1
    p_pilar1 = doc.add_paragraph()
    p_pilar1.paragraph_format.space_before = Pt(6)
    p_pilar1.paragraph_format.space_after = Pt(2)
    r_p1_t = p_pilar1.add_run("A. PORTAL WEB DEL ADMINISTRADOR (CONSOLA DE CONTROL FIDUCIARIO Y MULTI-EDIFICIO)")
    r_p1_t.font.name = "Calibri"
    r_p1_t.font.size = Pt(11.5)
    r_p1_t.font.bold = True
    r_p1_t.font.color.rgb = RGBColor(0x1E, 0x40, 0xAF)
    
    p_p1_desc = doc.add_paragraph()
    p_p1_desc.paragraph_format.line_spacing = 1.15
    p_p1_desc.paragraph_format.space_after = Pt(6)
    p_p1_desc.add_run(
        "Diseñado en React 18 con TypeScript estricto, es el centro de mando para la Junta de Condominio y los Administradores "
        "profesionales de carteras inmobiliarias:\n"
        "1. Conciliación Atómica de Pagos: Al verificar un reporte de pago bancario, el sistema imputa cronológicamente los fondos "
        "saldando deudas de alícuotas en milisegundos, actualizando el saldo del apartamento a $0.00 y emitiendo el comprobante de solvencia.\n"
        "2. Auditoría Criptográfica Inmutable (HMAC SHA-256): Cada transacción se sella criptográficamente con un hash irrepetible "
        "que registra fecha UTC, operador, IP y datos bancarios. Cero falsificaciones y cero comprobantes duplicados.\n"
        "3. Motor Multi-Moneda Dinámico: Soporte nativo de monedas base y divisas secundarias (USD, EUR, Moneda Local). La Junta puede alternar "
        "la visualización global en un clic para auditar la salud financiera sin pérdidas por diferencial cambiario.\n"
        "4. Mesa de Averías Centralizada: Bandeja técnica donde convergen los reportes del edificio con categorización de severidad (Baja, Media, "
        "Alta, Urgente), asignación de costos presupuestados y transición de estado hasta su resolución total.\n"
        "5. Publicador de Circulares y Normativas: Emisión formal de comunicados institucionales con distintivo prioritario y acuse de recibo.\n"
        "6. Control de Egresos y Rendición de Cuentas: Registro clasificado de gastos ordinarios y extraordinarios para asambleas de propietarios."
    )

    # Pilar 2
    p_pilar2 = doc.add_paragraph()
    p_pilar2.paragraph_format.space_before = Pt(6)
    p_pilar2.paragraph_format.space_after = Pt(2)
    r_p2_t = p_pilar2.add_run("B. APLICACIÓN MÓVIL DEL COPROPIETARIO (CON 'MODO SENIOR' PATENTADO)")
    r_p2_t.font.name = "Calibri"
    r_p2_t.font.size = Pt(11.5)
    r_p2_t.font.bold = True
    r_p2_t.font.color.rgb = RGBColor(0x05, 0x96, 0x69)
    
    p_p2_desc = doc.add_paragraph()
    p_p2_desc.paragraph_format.line_spacing = 1.15
    p_p2_desc.paragraph_format.space_after = Pt(6)
    p_p2_desc.add_run(
        "Desarrollada en Flutter con tecnología de renderizado adaptativo para smartphones Android e iOS:\n"
        "1. Los 3 Botones Sagrados: Erradica menús laberínticos. La pantalla de inicio contiene tres botones táctiles de gran tamaño (≥80dp):\n"
        "   • [1. CONSULTAR CUENTA]: Saldo consolidado al día, desglose en divisas y moneda local, recibos pendientes y botón para adjuntar pagos.\n"
        "   • [2. REPORTAR FALLA]: Incluye asistente de dictado por voz para que los residentes no tengan que teclear en pantallas pequeñas.\n"
        "   • [3. VER CIRCULARES]: Cartelera institucional con comunicados urgentes y notificaciones en tiempo real.\n"
        "2. Modo Senior Anti-Desbordamiento: Los textos pueden escalarse hasta un 200% sin que los micro-badges se desborden ni los "
        "botones se deformen, garantizando lectura cómoda y sin esfuerzo para adultos mayores.\n"
        "3. Estética Fiduciaria Ejecutiva: Paleta oscura en obsidiana y pizarra con contraste extremo WCAG AAA. Cero colores chillones o aspecto de juego."
    )

    # Pilar 3
    p_pilar3 = doc.add_paragraph()
    p_pilar3.paragraph_format.space_before = Pt(6)
    p_pilar3.paragraph_format.space_after = Pt(2)
    r_p3_t = p_pilar3.add_run("C. BLINDAJE DE CIBERSEGURIDAD, BASE DE DATOS Y AISLAMIENTO TOTAL")
    r_p3_t.font.name = "Calibri"
    r_p3_t.font.size = Pt(11.5)
    r_p3_t.font.bold = True
    r_p3_t.font.color.rgb = RGBColor(0x47, 0x55, 0x69)
    
    p_p3_desc = doc.add_paragraph()
    p_p3_desc.paragraph_format.line_spacing = 1.15
    p_p3_desc.paragraph_format.space_after = Pt(8)
    p_p3_desc.add_run(
        "• Aislamiento Absoluto por Condominio (Row-Level Security): Base de datos PostgreSQL 16 blindada a nivel de kernel. Ningún "
        "usuario de un edificio puede ver registros, nombres ni saldos de otro condominio.\n"
        "• Precisión Decimal Bancaria: Cero tolerancia al uso de 'float'. Todo cálculo financiero opera con precisión fija Decimal(18, 4) "
        "y redondeo bancario ROUND_HALF_EVEN, garantizando que jamás falte o sobre un centavo.\n"
        "• Cloudflare Zero Trust Tunnel: Servidores cloud sin puertos públicos abiertos a internet. Todo el tráfico viaja cifrado punto a punto "
        "con TLS 1.3 de extremo a extremo y mitigación automática contra ataques DDoS."
    )

    # -------------------------------------------------------------
    # 3. MATRIZ DE BENEFICIOS Y RETORNO DE INVERSIÓN (ROI)
    # -------------------------------------------------------------
    p_h3 = doc.add_paragraph()
    p_h3.paragraph_format.space_before = Pt(12)
    p_h3.paragraph_format.space_after = Pt(4)
    r_h3 = p_h3.add_run("3. BENEFICIOS TANGIBLES Y RETORNO DE INVERSIÓN (ROI)")
    r_h3.font.name = "Calibri"
    r_h3.font.size = Pt(14)
    r_h3.font.bold = True
    r_h3.font.color.rgb = RGBColor(0x0B, 0x0F, 0x17)
    
    tbl_roi = doc.add_table(rows=4, cols=3)
    tbl_roi.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl_roi, color="CBD5E1", sz="4")
    
    roi_headers = ["PARA LA JUNTA DE CONDOMINIO", "PARA EL ADMINISTRADOR", "PARA EL COPROPIETARIO"]
    hdr_row = tbl_roi.rows[0]
    for idx, text in enumerate(roi_headers):
        cell = hdr_row.cells[idx]
        set_cell_background(cell, "1E293B")
        set_cell_margins(cell, top=100, bottom=100, left=120, right=100)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(text)
        run.font.name = "Calibri"
        run.font.size = Pt(9.5)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        
    roi_rows = [
        ("Reducción de Morosidad (40% al 60%):\nEl saldo transparente y al día en el móvil estimula la puntualidad de pago.",
         "Ahorro de +25 horas mensuales:\nConciliación bancaria en 1 clic y emisión automática de estados de cuenta.",
         "Información en tiempo real:\nConsulta su cuenta en 2 segundos desde cualquier parte del mundo."),
        ("Rendición de Cuentas Blindada:\nHistorial criptográfico HMAC SHA-256 irrefutable que protege el honor de la Junta.",
         "Gestión Multi-Inmueble Centralizada:\nAdministre 1, 5 o 20 edificios desde una misma consola sin cruce de datos.",
         "Inclusión de Adultos Mayores:\nApp legible con Modo Senior y reporte de fallas por dictado de voz."),
        ("Valorización del Inmueble:\nEdificios solventes y tecnológicamente organizados cotizan a mayor precio de venta.",
         "Canalización de Incidencias:\nElimina el estrés de atender reclamos desordenados en chats personales.",
         "Historial Seguro en la Nube:\nRecibos de condominio y solvencias archivados digitalmente 24/7.")
    ]
    
    col_w_roi = [Inches(2.2), Inches(2.2), Inches(2.3)]
    for r_idx, (c1, c2, c3) in enumerate(roi_rows):
        row = tbl_roi.rows[r_idx + 1]
        bg = "FFFFFF" if r_idx % 2 == 0 else "F8FAFC"
        for c_idx, val in enumerate([c1, c2, c3]):
            cell = row.cells[c_idx]
            cell.width = col_w_roi[c_idx]
            set_cell_background(cell, bg)
            set_cell_margins(cell, top=100, bottom=100, left=120, right=100)
            p = cell.paragraphs[0]
            p.paragraph_format.line_spacing = 1.15
            run = p.add_run(val)
            run.font.name = "Calibri"
            run.font.size = Pt(9)
            run.font.color.rgb = RGBColor(0x33, 0x41, 0x55)

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # -------------------------------------------------------------
    # 4. MATRIZ DE PLANES Y PRECIOS TRANSPARENTES
    # -------------------------------------------------------------
    p_h4 = doc.add_paragraph()
    p_h4.paragraph_format.space_before = Pt(12)
    p_h4.paragraph_format.space_after = Pt(4)
    r_h4 = p_h4.add_run("4. MATRIZ DE LICENCIAMIENTO CORPORATIVO Y PRECIOS")
    r_h4.font.name = "Calibri"
    r_h4.font.size = Pt(14)
    r_h4.font.bold = True
    r_h4.font.color.rgb = RGBColor(0x0B, 0x0F, 0x17)
    
    p_price_intro = doc.add_paragraph()
    p_price_intro.paragraph_format.line_spacing = 1.15
    p_price_intro.paragraph_format.space_after = Pt(8)
    p_price_intro.add_run(
        "Nuestra estructura de inversión opera bajo un modelo SaaS predecible, sin costos ocultos por instalación, "
        "con actualizaciones continuas y con servidores cloud de alta disponibilidad incluidos:"
    )
    
    tbl_price = doc.add_table(rows=8, cols=4)
    tbl_price.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl_price, color="CBD5E1", sz="4")
    
    plan_headers = ["CARACTERÍSTICA", "PLAN BÁSICO\n(Edificios Solos)", "PLAN PROFESIONAL\n(Consorcios / Sugerido)", "PLAN ENTERPRISE\n(Grandes Consorcios)"]
    hdr_p_row = tbl_price.rows[0]
    for idx, text in enumerate(plan_headers):
        cell = hdr_p_row.cells[idx]
        set_cell_background(cell, "0F172A" if idx == 0 else ("1E40AF" if idx == 2 else "1E293B"))
        set_cell_margins(cell, top=100, bottom=100, left=100, right=100)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(text)
        run.font.name = "Calibri"
        run.font.size = Pt(9)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        
    price_matrix = [
        ("Cuota Mensual", "$25.00 / mes", "$75.00 / mes", "$180.00 / mes"),
        ("Suscripción Anual (-20% Ahorro)", "$20.00 / mes ($240/año)", "$60.00 / mes ($720/año)", "$144.00 / mes ($1,728/año)"),
        ("Capacidad de Unidades", "Hasta 50 Apartamentos", "Hasta 150 Apartamentos", "Unidades Ilimitadas"),
        ("Alcance de Inmuebles", "1 Edificio / Torre", "Hasta 3 Torres o Edificios", "Inmuebles Ilimitados"),
        ("Componentes Ecosistema", "Web Admin + App Móvil", "Web Admin + App Móvil", "Web Admin + App Móvil"),
        ("Auditoría Criptográfica", "Básica", "HMAC SHA-256 Avanzada", "HMAC SHA-256 Inmutable"),
        ("SLA y Soporte Técnico", "Soporte Estándar", "Soporte Prioritario 24/7", "SLA 99.99% + Gerente VIP")
    ]
    
    col_w_p = [Inches(1.8), Inches(1.6), Inches(1.7), Inches(1.6)]
    for r_idx, row_vals in enumerate(price_matrix):
        row = tbl_price.rows[r_idx + 1]
        bg = "FFFFFF" if r_idx % 2 == 0 else "F8FAFC"
        for c_idx, val in enumerate(row_vals):
            cell = row.cells[c_idx]
            cell.width = col_w_p[c_idx]
            set_cell_background(cell, bg)
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if c_idx > 0 else WD_ALIGN_PARAGRAPH.LEFT
            run = p.add_run(val)
            run.font.name = "Calibri"
            run.font.size = Pt(8.5)
            if c_idx == 2 or (c_idx > 0 and r_idx < 2):
                run.font.bold = True
            run.font.color.rgb = RGBColor(0x1E, 0x40, 0xAF) if (c_idx == 2 and r_idx < 2) else RGBColor(0x1E, 0x29, 0x3B)

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    add_callout(
        doc,
        "ANÁLISIS DEL COSTO POR APARTAMENTO (EL ARGUMENTO DE CIERRE):",
        "Para un condominio típico de 60 apartamentos contratando el Plan Profesional en modalidad anual ($60.00 / mes):\n"
        "Costo Mensual por Apartamento = $60.00 / 60 = $1.00 USD al mes.\n"
        "Por tan solo $1.00 USD mensual por propietario (menos de lo que cuesta un café o una fotocopia), la comunidad "
        "accede a tecnología fiduciaria de banca privada, erradica la morosidad y garantiza absoluta transparencia en sus fondos."
    )

    # -------------------------------------------------------------
    # 5. PLAN DE PUESTA EN MARCHA EN 72 HORAS
    # -------------------------------------------------------------
    p_h5 = doc.add_paragraph()
    p_h5.paragraph_format.space_before = Pt(12)
    p_h5.paragraph_format.space_after = Pt(4)
    r_h5 = p_h5.add_run("5. IMPLEMENTACIÓN Y PUESTA EN MARCHA EN 72 HORAS")
    r_h5.font.name = "Calibri"
    r_h5.font.size = Pt(14)
    r_h5.font.bold = True
    r_h5.font.color.rgb = RGBColor(0x0B, 0x0F, 0x17)
    
    p_imp = doc.add_paragraph()
    p_imp.paragraph_format.line_spacing = 1.15
    p_imp.paragraph_format.space_after = Pt(8)
    p_imp.add_run(
        "Nuestro modelo cloud no requiere instalaciones físicas en el edificio ni compras de servidores locales:\n\n"
        "• DÍA 1 — Carga y Parametrización: La Junta o Administrador suministra la nómina de apartamentos, alícuotas y saldos iniciales "
        "en archivo Excel. El equipo técnico de TEPUY CONDO NEXUS realiza la importación y activa el aislamiento RLS del inmueble.\n"
        "• DÍA 2 — Inducción Ejecutiva: Entrega de credenciales maestras y sesión virtual de 30 minutos con la Junta y Administrador para "
        "demostrar la verificación de pagos, visualización de fondos y emisión de comunicados.\n"
        "• DÍA 3 — Lanzamiento a la Comunidad: Emisión de la primera circular institucional de bienvenida con los enlaces directos de descarga "
        "de la App Móvil para los copropietarios."
    )

    # -------------------------------------------------------------
    # 6. CREDENCIALES TECNOLÓGICAS Y CANALES DE CONTACTO
    # -------------------------------------------------------------
    p_h6 = doc.add_paragraph()
    p_h6.paragraph_format.space_before = Pt(12)
    p_h6.paragraph_format.space_after = Pt(4)
    r_h6 = p_h6.add_run("6. CREDENCIALES DE INFRAESTRUCTURA & CONTACTO COMERCIAL")
    r_h6.font.name = "Calibri"
    r_h6.font.size = Pt(14)
    r_h6.font.bold = True
    r_h6.font.color.rgb = RGBColor(0x0B, 0x0F, 0x17)
    
    p_contact = doc.add_paragraph()
    p_contact.paragraph_format.line_spacing = 1.15
    p_contact.paragraph_format.space_after = Pt(12)
    p_contact.add_run(
        "El ecosistema opera en una infraestructura global de alta disponibilidad:\n"
        "• Portal Web & Landing Page Corporativa: https://condominios.tepuynexus.com (Vercel Edge Network + Cloudflare Security)\n"
        "• API Backend Asíncrono & Base de Datos: https://api-condominios.tepuynexus.com (Hetzner Datacenter Nuremberg + Cloudflare Tunnel)\n"
        "• Dirección General & Atención B2B: Alfredo R. Martínez, CEO & Arquitecto de Software\n"
        "• Canales de Atención: asesorias@tepuynexus.com | admin@tepuynexus.com\n"
        "• Registro de Solicitud: Puede generar un folio criptográfico de cotización instantáneo (NX-B2B-XXXXXX) directamente en la vitrina web."
    )
    
    p_sign = doc.add_paragraph()
    p_sign.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sign.paragraph_format.space_before = Pt(16)
    p_sign.paragraph_format.space_after = Pt(2)
    r_sign_author = p_sign.add_run("ALFREDO R. MARTÍNEZ\n")
    r_sign_author.font.name = "Calibri"
    r_sign_author.font.size = Pt(11)
    r_sign_author.font.bold = True
    r_sign_author.font.color.rgb = RGBColor(0x0B, 0x0F, 0x17)
    
    r_sign_role = p_sign.add_run("CEO & Arquitecto Fiduciario — TEPUY CONDO NEXUS\nSoluciones Tepuy Venezuela & Global")
    r_sign_role.font.name = "Calibri"
    r_sign_role.font.size = Pt(9.5)
    r_sign_role.font.color.rgb = RGBColor(0x64, 0x74, 0x8B)

    # -------------------------------------------------------------
    # GUARDAR DOCUMENTO
    # -------------------------------------------------------------
    output_filename = "TEPUY_CONDO_NEXUS_Propuesta_Comercial_Ejecutiva.docx"
    output_path = os.path.join(os.getcwd(), output_filename)
    doc.save(output_path)
    print(f"[OK] Documento generado exitosamente en: {output_path}")
    return output_path

if __name__ == "__main__":
    build_sales_document()
