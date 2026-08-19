// controllers/pdfController.js
// Genera un PDF con la ficha de un usuario: datos personales +
// datos complementarios (edad, ci, direccion, departamento, municipio),
// si es que el usuario los tiene registrados.

const PDFDocument = require('pdfkit');
const { Usuario, Complementario } = require('../models');

// GET /api/users/:id/pdf
async function generarPDF(req, res) {
  try {
    const { id } = req.params;

    const usuario = await Usuario.findByPk(id, {
      attributes: ['id', 'paterno', 'materno', 'nombres', 'ci', 'telefono', 'correo', 'rol', 'createdAt'],
      include: [{ model: Complementario }],
    });

    if (!usuario) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado.' });
    }

    const doc = new PDFDocument({ size: 'A4', margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=ficha_usuario_${usuario.id}.pdf`);
    doc.pipe(res);

    // ---- Encabezado ----
    doc
      .fontSize(20)
      .fillColor('#2c3e50')
      .text('Ficha de Usuario', { align: 'center' })
      .moveDown(0.3);
    doc
      .fontSize(10)
      .fillColor('#888')
      .text(`Generado el ${new Date().toLocaleString('es-BO')}`, { align: 'center' })
      .moveDown(1.5);

    // ---- Datos personales ----
    doc.fontSize(14).fillColor('#2c3e50').text('Datos personales');
    doc.moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).strokeColor('#dddddd').stroke();
    doc.moveDown(0.5);

    const filaPersonal = (etiqueta, valor) => {
      doc
        .fontSize(11)
        .fillColor('#333')
        .text(`${etiqueta}: `, { continued: true })
        .fillColor('#000')
        .text(valor || '-');
    };

    filaPersonal('Apellido paterno', usuario.paterno);
    filaPersonal('Apellido materno', usuario.materno);
    filaPersonal('Nombres', usuario.nombres);
    filaPersonal('C.I.', usuario.ci);
    filaPersonal('Teléfono', usuario.telefono);
    filaPersonal('Correo', usuario.correo);
    filaPersonal('Rol', usuario.rol);
    doc.moveDown(1.2);

    // ---- Datos complementarios ----
    doc.fontSize(14).fillColor('#2c3e50').text('Datos complementarios');
    doc.moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).strokeColor('#dddddd').stroke();
    doc.moveDown(0.5);

    if (usuario.Complementario) {
      const c = usuario.Complementario;
      filaPersonal('Edad', String(c.edad));
      filaPersonal('C.I. (complementario)', c.ci);
      filaPersonal('Dirección', c.direccion);
      filaPersonal('Departamento', c.departamento);
      filaPersonal('Municipio', c.municipio);
    } else {
      doc.fontSize(11).fillColor('#999').text('Este usuario no tiene datos complementarios registrados.');
    }

    doc.end();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ ok: false, mensaje: 'Error al generar el PDF.', error: error.message });
  }
}

module.exports = { generarPDF };
