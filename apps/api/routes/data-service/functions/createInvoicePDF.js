const fs = require("fs");
const PDFDocument = require("pdfkit");
const { storeFileFromPath } = require('../../../utils/storage');

async function createInvoice(invoice, path) {
  let doc = new PDFDocument({ size: "A4", margin: 50 });

  generateHeader(doc);
  generateCustomerInformation(doc, invoice);
  generateInvoiceTable(doc, invoice);
  generateFooter(doc);
  
  var writestream = fs.createWriteStream(path);
  doc.pipe(writestream);
  
    writestream.on('finish', async () => {
      console.log('Created Receipt, storing locally');
      await storeFileFromPath(path, "user_invoices/"+invoice.order_id+".pdf");
      writestream.close();
    }).on('error', async (file_err)=>{
    console.log(file_err);
  });
  doc.end();
}

function generateHeader(doc) {
  doc
    .image(`./public/images/tabme-logo-proto.png`, 50, 45, { width: 100 })
    .fillColor("#444444")
    .fontSize(20)
    .text("", 110, 57)
    .fontSize(10)
    .text("Tabme UG (haftungsbeschränkt)", 200, 50, { align: "right" })
    .text("Bielefeld", 200, 65, { align: "right" })
    .text("Germany", 200, 80, { align: "right" })
    .moveDown();
}

function generateCustomerInformation(doc, invoice) {
  doc
    .fillColor("#444444")
    .fontSize(20)
    .text("Receipt", 50, 160)
    .fontSize(10)
    .text("("+invoice.status+")", 125,165)

  generateHr(doc, 185);

  const customerInformationTop = 200;

  doc
    .fontSize(10)
    .text("Receipt Order ID:", 50, customerInformationTop)
    .font("Helvetica-Bold")
    .text(String(invoice.invoice_nr.toString()).slice(18, 24).toUpperCase(), 150, customerInformationTop)
    .font("Helvetica")
    .text("Payment ID:", 50, customerInformationTop+15)
    .text(String(invoice.payment_id).slice(18, 24).toUpperCase(), 150, customerInformationTop+15)
    .font("Helvetica")
    .text("Receipt Date:", 50, customerInformationTop + 30)
    .text(formatDate(new Date()), 150, customerInformationTop + 30)
    .text("Amount Paid :", 50, customerInformationTop + 45)
    .text(
      formatCurrency(invoice.currency, invoice.amount),
      150,
      customerInformationTop + 45
    )

    .font("Helvetica-Bold")
    .text(invoice.shipping.name, 300, customerInformationTop)
    .font("Helvetica")
    .text(invoice.shipping.phone, 300, customerInformationTop +15)
    .text(invoice.shipping.email, 300, customerInformationTop +30)
    .text(invoice.shipping.address, 300, customerInformationTop + 45)
    .text(
        invoice.shipping.state +
        ", " +
        invoice.shipping.country,
      300,
      customerInformationTop + 60
    )
    .moveDown();

  generateHr(doc, 295);
}

function generateInvoiceTable(doc, invoice) {
  let i;
  const invoiceTableTop = 330;

  doc.font("Helvetica-Bold");
  generateTableRow(
    doc,
    invoiceTableTop,
    "Dish / Item",
    "Customisations / AddOns",
    "Base Price",
    "Add-on Price",
    "Quantity",
    "Item Total", true
  );
  generateHr(doc, invoiceTableTop + 25);
  doc.font("Helvetica");

  for (i = 0; i < invoice.items.length; i++) {
    const item = invoice.items[i];
    const position = invoiceTableTop + (i + 1) * 30;
    generateTableRow(
      doc,
      position,
      item.item,
      item.description,
      formatCurrency(invoice.currency, item.basePrice),
      formatCurrency(invoice.currency,item.addonPrice),
      item.quantity,
      formatCurrency(invoice.currency,item.amount)
    );

    generateHr(doc, position + 25);
  }

  const subtotalPosition = invoiceTableTop + (i + 1) * 30;
  generateTableRow(
    doc,
    subtotalPosition,
    "",
    "",
    "",
    "",
    "Subtotal",
    formatCurrency(invoice.currency,invoice.subtotal)
  );

  const paidToDatePosition = subtotalPosition + 0;
  // generateTableRow(
  //   doc,
  //   paidToDatePosition,
  //   "",
  //   "",
  //   "",
  //   "",
  //   "Tax ("+invoice.taxlabel+") +"+invoice.taxpercent + "%",
  //   formatCurrency(invoice.tax)
  // );

  const promoPosition = paidToDatePosition + 20;
  generateTableRow(
    doc,
    promoPosition,
    "",
    "",
    "",
    "",
    "Promo -"+invoice.discount + "%",
    formatCurrency(invoice.currency,invoice.promo)
  );

  const tipPosition = promoPosition + 20;
  generateTableRow(
    doc,
    tipPosition,
    "",
    "",
    "",
    "",
    "Tip ",
    formatCurrency(invoice.currency,invoice.tip)
  );

  const deliveryPosition = tipPosition + 20;
  generateTableRow(
    doc,
    deliveryPosition,
    "",
    "",
    "",
    "",
    "Delivery Fee ",
    formatCurrency(invoice.currency,invoice.delivery_fee)
  );

  const duePosition = deliveryPosition + 25;
  doc.font("Helvetica-Bold");
  generateTableRow(
    doc,
    duePosition,
    "",
    "",
    "",
    "",
    "Total Amount",
    formatCurrency(invoice.currency,invoice.amount)
  );
  doc.font("Helvetica");
}

function generateFooter(doc) {
  doc
    .fontSize(10)
    .text(
      "Thank you for using tabme. This receipt is for information purposes only. ",
      50,
      780,
      { align: "center", width: 500 }
    );
}

function generateTableRow(
  doc,
  y,
  item,
  description,
  basePrice,
  addonPrice,
  quantity,
  amount, first=false
) {
  if(!first){
    doc
    .fontSize(7)
    .text(item, 50, y)
    .fontSize(6)
    .text(description, 150, y, {width:175, align:'left'})
    .fontSize(8)
    .text(basePrice, 250, y, { width: 90, align: "right" })
    .text(addonPrice, 330, y, { width: 90, align: "right" })
    .text(quantity, 390, y, { width: 90, align: "right" })
    .text(amount, 0, y, { align: "right" });
  }else{
    doc
    .fontSize(8)
    .text(item, 50, y) 
    .text(description, 150, y, {width:175, align:'left'})
    .text(basePrice, 250, y, { width: 90, align: "right" })
    .text(addonPrice, 330, y, { width: 90, align: "right" })
    .text(quantity, 390, y, { width: 90, align: "right" })
    .text(amount, 0, y, { align: "right" });
  }
 
}

function generateHr(doc, y) {
  doc
    .strokeColor("#aaaaaa")
    .lineWidth(1)
    .moveTo(50, y)
    .lineTo(550, y)
    .stroke();
}

function formatCurrency( currency, cents) {
  return currency + " " + (cents / 100).toFixed(2);
}

function formatDate(date) {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();

  return year + "/" + month + "/" + day;
}

module.exports = {
  createInvoice
};