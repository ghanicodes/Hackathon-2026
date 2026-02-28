import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

const generatePrescriptionPDF = (prescriptionData, outputPath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument();
      const stream = fs.createWriteStream(outputPath);

      doc.pipe(stream);

      // Header
      doc.fontSize(20).font("Helvetica-Bold").text("MEDICAL PRESCRIPTION", {
        align: "center",
      });
      doc.fontSize(10).font("Helvetica").text("", { align: "center" });

      // Clinic Info
      doc.fontSize(11).font("Helvetica-Bold").text("CLINIC INFORMATION", {
        underline: true,
      });
      doc.fontSize(10).font("Helvetica")
        .text(`Clinic: ${prescriptionData.clinicName || "N/A"}`)
        .text(`Address: ${prescriptionData.clinicAddress || "N/A"}`)
        .text(`Phone: ${prescriptionData.clinicPhone || "N/A"}`)
        .text("");

      // Doctor Info
      doc.fontSize(11).font("Helvetica-Bold").text("DOCTOR INFORMATION", {
        underline: true,
      });
      doc.fontSize(10).font("Helvetica")
        .text(`Dr. ${prescriptionData.doctorName || "N/A"}`)
        .text(`Specialization: ${prescriptionData.specialization || "N/A"}`)
        .text(`License #: ${prescriptionData.licenseNumber || "N/A"}`)
        .text("");

      // Patient Info
      doc.fontSize(11).font("Helvetica-Bold").text("PATIENT INFORMATION", {
        underline: true,
      });
      doc.fontSize(10).font("Helvetica")
        .text(`Name: ${prescriptionData.patientName || "N/A"}`)
        .text(`Age: ${prescriptionData.patientAge || "N/A"} years`)
        .text(`Gender: ${prescriptionData.patientGender || "N/A"}`)
        .text(`Contact: ${prescriptionData.patientContact || "N/A"}`)
        .text("");

      // Diagnosis
      doc.fontSize(11).font("Helvetica-Bold").text("DIAGNOSIS", {
        underline: true,
      });
      doc.fontSize(10).font("Helvetica")
        .text(`Condition: ${prescriptionData.condition || "N/A"}`)
        .text(`Severity: ${prescriptionData.severity || "N/A"}`)
        .text("Notes: ", { continued: true })
        .text(prescriptionData.diagnosisNotes || "N/A")
        .text("");

      // Medicines
      doc.fontSize(11).font("Helvetica-Bold").text("PRESCRIBED MEDICINES", {
        underline: true,
      });

      if (prescriptionData.medicines && prescriptionData.medicines.length > 0) {
        prescriptionData.medicines.forEach((medicine, index) => {
          doc.fontSize(10).font("Helvetica-Bold")
            .text(`${index + 1}. ${medicine.name || "N/A"}`);
          doc.fontSize(9).font("Helvetica")
            .text(`   Dosage: ${medicine.dosage || "N/A"}`)
            .text(`   Frequency: ${medicine.frequency || "N/A"}`)
            .text(`   Duration: ${medicine.duration || "N/A"}`)
            .text(`   Notes: ${medicine.notes || "N/A"}`)
            .text("");
        });
      } else {
        doc.fontSize(10).font("Helvetica").text("No medicines prescribed");
      }
      doc.text("");

      // Recommended Tests
      if (prescriptionData.tests && prescriptionData.tests.length > 0) {
        doc.fontSize(11).font("Helvetica-Bold").text("RECOMMENDED TESTS", {
          underline: true,
        });
        prescriptionData.tests.forEach((test, index) => {
          doc.fontSize(10).font("Helvetica")
            .text(`${index + 1}. ${test.name || "N/A"} (${test.urgency || "Routine"})`);
        });
        doc.text("");
      }

      // Lifestyle Recommendations
      if (prescriptionData.lifestyle && prescriptionData.lifestyle.length > 0) {
        doc.fontSize(11).font("Helvetica-Bold").text("LIFESTYLE RECOMMENDATIONS", {
          underline: true,
        });
        prescriptionData.lifestyle.forEach((rec, index) => {
          doc.fontSize(10).font("Helvetica").text(`${index + 1}. ${rec}`);
        });
        doc.text("");
      }

      // Follow-up
      doc.fontSize(11).font("Helvetica-Bold").text("FOLLOW-UP", {
        underline: true,
      });
      doc.fontSize(10).font("Helvetica")
        .text(prescriptionData.followUpDate 
          ? `Follow-up Date: ${new Date(prescriptionData.followUpDate).toLocaleDateString()}` 
          : "Follow-up as needed");
      doc.text("");

      // Additional Notes
      if (prescriptionData.additionalNotes) {
        doc.fontSize(11).font("Helvetica-Bold").text("ADDITIONAL NOTES", {
          underline: true,
        });
        doc.fontSize(10).font("Helvetica").text(prescriptionData.additionalNotes);
        doc.text("");
      }

      // Date and Signature
      const currentDate = new Date().toLocaleDateString();
      doc.fontSize(10).font("Helvetica")
        .text(`Date: ${currentDate}`)
        .text("")
        .text("Doctor Signature: ________________________")
        .text("")
        .text("")
        .fontSize(8).font("Helvetica").text(
          "DISCLAIMER: This prescription is for reference only. Follow doctor's instructions carefully. Do not share medicines with others.",
          { align: "center" }
        );

      doc.end();

      stream.on("finish", () => {
        resolve(outputPath);
      });

    } catch (error) {
      reject(error);
    }
  });
};

export { generatePrescriptionPDF };
