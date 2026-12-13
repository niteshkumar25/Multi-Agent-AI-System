
import PDFDocument from "pdfkit";

const COLORS = {
  primary: "#2563EB",
  dark: "#0F172A",
  text: "#334155",
  muted: "#64748B",
  light: "#F1F5F9",
  border: "#E2E8F0",
  white: "#FFFFFF",
};

export const generatePdf = async (data) => {
  return new Promise((resolve, reject) => {
    try {
      if (!data?.title || !Array.isArray(data?.sections)) {
        throw new Error("Invalid PDF data");
      }

      const doc = new PDFDocument({
        size: "A4",
        margins: {
          top: 50,
          bottom: 55,
          left: 55,
          right: 55,
        },
        bufferPages: true,
        info: {
          Title: data.title,
          Author: "Multi-Agent",
          Creator: "Multi-Agent AI System",
        },
      });

      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));

      doc.on("end", () => {
        resolve(Buffer.concat(chunks));
      });

      doc.on("error", reject);

      const pageWidth = doc.page.width;
      const contentWidth =
        pageWidth - doc.page.margins.left - doc.page.margins.right;

      const bottomLimit =
        doc.page.height - doc.page.margins.bottom - 20;

      // -----------------------------
      // HEADER
      // -----------------------------

      doc
        .rect(0, 0, pageWidth, 10)
        .fill(COLORS.primary);

      doc
        .font("Helvetica-Bold")
        .fontSize(27)
        .fillColor(COLORS.dark)
        .text(data.title, {
          width: contentWidth,
          align: "center",
          lineGap: 3,
        });

      doc.moveDown(0.5);

      if (data.subtitle) {
        doc
          .font("Helvetica")
          .fontSize(13)
          .fillColor(COLORS.muted)
          .text(data.subtitle, {
            width: contentWidth,
            align: "center",
            lineGap: 3,
          });
      }

      doc.moveDown(1);

      // Header divider
      doc
        .strokeColor(COLORS.border)
        .lineWidth(1)
        .moveTo(doc.page.margins.left, doc.y)
        .lineTo(
          pageWidth - doc.page.margins.right,
          doc.y
        )
        .stroke();

      doc.y += 22;

      // -----------------------------
      // SECTIONS
      // -----------------------------

      data.sections.forEach((section, index) => {
        const heading = section.heading || `Section ${index + 1}`;
        const points = Array.isArray(section.points)
          ? section.points
          : [];

        if (points.length === 0 && !heading) return;

        doc.font("Helvetica-Bold").fontSize(16);

        const headingHeight = doc.heightOfString(heading, {
          width: contentWidth,
          lineGap: 2,
        });

        // Keep heading and some content together
        if (doc.y + headingHeight + 45 > bottomLimit) {
          doc.addPage();
        }

        // Section heading
        doc
          .font("Helvetica-Bold")
          .fontSize(16)
          .fillColor(COLORS.primary)
          .text(heading, {
            width: contentWidth,
            lineGap: 2,
          });

        const headingEndY = doc.y;

        // Divider
        doc
          .strokeColor(COLORS.border)
          .lineWidth(0.7)
          .moveTo(doc.page.margins.left, headingEndY + 5)
          .lineTo(
            pageWidth - doc.page.margins.right,
            headingEndY + 5
          )
          .stroke();

        doc.y = headingEndY + 17;

        // -----------------------------
        // BULLET POINTS
        // -----------------------------

        points.forEach((point) => {
          const text = String(point);

          doc
            .font("Helvetica")
            .fontSize(10.5);

          const textWidth = contentWidth - 22;

          const textHeight = doc.heightOfString(text, {
            width: textWidth,
            lineGap: 3,
          });

          // Check page space
          if (doc.y + textHeight + 12 > bottomLimit) {
            doc.addPage();
          }

          const bulletY = doc.y + 6;

          // Bullet circle
          doc
            .circle(
              doc.page.margins.left + 4,
              bulletY,
              2
            )
            .fill(COLORS.primary);

          // Bullet text
          doc
            .font("Helvetica")
            .fontSize(10.5)
            .fillColor(COLORS.text)
            .text(
              text,
              doc.page.margins.left + 18,
              doc.y,
              {
                width: textWidth,
                lineGap: 3,
                align: "left",
              }
            );

          // Compact spacing
          doc.y += 10;
        });

        doc.y += 15;
      });

      // -----------------------------
      // FOOTER AND PAGE NUMBERS
      // -----------------------------

      const range = doc.bufferedPageRange();

      for (
        let i = range.start;
        i < range.start + range.count;
        i++
      ) {
        doc.switchToPage(i);

        const footerY = doc.page.height - 38;

        // Footer divider
        doc
          .strokeColor(COLORS.border)
          .lineWidth(0.7)
          .moveTo(doc.page.margins.left, footerY - 10)
          .lineTo(
            pageWidth - doc.page.margins.right,
            footerY - 10
          )
          .stroke();

        // Footer text
        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor(COLORS.muted)
          .text(
            "GENERATED BY MULTI-AGENT AI SYSTEM",
            doc.page.margins.left,
            footerY,
            {
              width: contentWidth / 2,
              lineBreak: false,
            }
          );

        // Page number
        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor(COLORS.muted)
          .text(
            `Page ${i + 1} of ${range.count}`,
            doc.page.margins.left + contentWidth / 2,
            footerY,
            {
              width: contentWidth / 2,
              align: "right",
              lineBreak: false,
            }
          );
      }

      // Finish PDF
      doc.end();

    } catch (error) {
      console.error("PDF generation error:", error);
      reject(error);
    }
  });
};
