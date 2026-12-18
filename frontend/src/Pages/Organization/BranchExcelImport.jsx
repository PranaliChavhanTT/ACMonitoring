
// // import React, { useRef, useState } from "react";
// // import { FileUp, X, AlertTriangle, CheckCircle } from "lucide-react";

// // const getToken = () =>
// //   localStorage.getItem("token") ||
// //   localStorage.getItem("authToken") ||
// //   localStorage.getItem("access_token") ||
// //   localStorage.getItem("accessToken") ||
// //   "";

// // function BranchExcelImport({
// //   apiBase,
// //   customerId,
// //   onImported,
// // }) {
// //   const inputRef = useRef(null);

// //   const [busy, setBusy] = useState(false);
// //   const [message, setMessage] = useState("");
// //   const [validationErrors, setValidationErrors] = useState([]);
// //   const [showErrors, setShowErrors] = useState(false);

// //   const importFile = async (event) => {
// //     const file = event.target.files?.[0];
// //     event.target.value = "";

// //     if (!file) return;

// //     setMessage("");
// //     setValidationErrors([]);

// //     if (!file.name.toLowerCase().endsWith(".xlsx")) {
// //       setMessage("Please upload an .xlsx Excel workbook.");
// //       return;
// //     }

// //     if (!customerId) {
// //       setMessage("Please select a customer first.");
// //       return;
// //     }

// //     const formData = new FormData();
// //     formData.append("file", file);
// //     formData.append("customer_id", customerId);

// //     const token = getToken();

// //     setBusy(true);
// //     setMessage("Validating Excel rows...");

// //     try {
// //       const response = await fetch(
// //         `${apiBase}/branches/import-excel/`,
// //         {
// //           method: "POST",
// //           headers: {
// //             ...(token
// //               ? {
// //                   Authorization: token.startsWith("Bearer ")
// //                     ? token
// //                     : `Bearer ${token}`,
// //                 }
// //               : {}),
// //           },
// //           body: formData,
// //           cache: "no-store",
// //         }
// //       );

// //       const result = await response.json().catch(() => ({}));

// //       if (!response.ok) {
// //         const errors = Array.isArray(result.errors)
// //           ? result.errors.map((item) =>
// //               typeof item === "string"
// //                 ? {
// //                     row: "-",
// //                     column: "Excel",
// //                     message: item,
// //                   }
// //                 : item
// //             )
// //           : [];

// //         if (errors.length > 0) {
// //           setValidationErrors(errors);
// //           setShowErrors(true);
// //           setMessage(
// //             result.message ||
// //               "Validation failed. No branches were saved."
// //           );
// //         } else {
// //           const details =
// //             result.detail ||
// //             result.message ||
// //             result.file ||
// //             result.customer_id ||
// //             "Unable to validate Excel file.";

// //           setMessage(
// //             typeof details === "object"
// //               ? JSON.stringify(details)
// //               : details
// //           );
// //         }

// //         return;
// //       }

// //       setMessage(
// //         result.message ||
// //           `Successfully imported ${result.imported_count || 0} branches.`
// //       );

// //       if (onImported) {
// //         await onImported();
// //       }
// //     } catch (error) {
// //       setMessage(error.message || "Unable to import Excel file.");
// //     } finally {
// //       setBusy(false);
// //     }
// //   };

// //   return (
// //     <>
// //       <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
// //         <input
// //           ref={inputRef}
// //           type="file"
// //           accept=".xlsx"
// //           onChange={importFile}
// //           style={{ display: "none" }}
// //         />

// //         <button
// //           type="button"
// //           className="customer-style-action-btn"
// //           onClick={() => inputRef.current?.click()}
// //           disabled={busy || !customerId}
// //         >
// //           <FileUp size={16} />
// //           {busy ? "Validating..." : "Import Excel"}
// //         </button>
// //       </div>

// //       {message && (
// //         <p
// //           role="status"
// //           style={{
// //             color: message.includes("Successfully")
// //               ? "#067647"
// //               : "#b42318",
// //             fontSize: 13,
// //             marginTop: 8,
// //           }}
// //         >
// //           {message}
// //         </p>
// //       )}

// //       {showErrors && (
// //         <div
// //           onClick={() => setShowErrors(false)}
// //           style={{
// //             position: "fixed",
// //             inset: 0,
// //             background: "rgba(0,0,0,0.55)",
// //             display: "flex",
// //             justifyContent: "center",
// //             alignItems: "center",
// //             zIndex: 99999,
// //             padding: 16,
// //           }}
// //         >
// //           <div
// //             role="dialog"
// //             aria-modal="true"
// //             aria-labelledby="branch-import-error-title"
// //             onClick={(e) => e.stopPropagation()}
// //             style={{
// //               background: "#fff",
// //               borderRadius: 12,
// //               width: "100%",
// //               maxWidth: 850,
// //               maxHeight: "85vh",
// //               display: "flex",
// //               flexDirection: "column",
// //               boxShadow: "0 15px 50px rgba(0,0,0,0.25)",
// //             }}
// //           >
// //             <div
// //               style={{
// //                 padding: 20,
// //                 borderBottom: "1px solid #eee",
// //                 display: "flex",
// //                 justifyContent: "space-between",
// //                 alignItems: "center",
// //                 gap: 12,
// //               }}
// //             >
// //               <div>
// //                 <h3
// //                   id="branch-import-error-title"
// //                   style={{
// //                     margin: 0,
// //                     color: "#b42318",
// //                     display: "flex",
// //                     alignItems: "center",
// //                     gap: 8,
// //                   }}
// //                 >
// //                   <AlertTriangle size={21} />
// //                   Excel Validation Errors
// //                 </h3>

// //                 <p style={{ margin: "7px 0 0", color: "#667085" }}>
// //                   {validationErrors.length} validation error(s) found.
// //                   No branches were saved.
// //                 </p>
// //               </div>

// //               <button
// //                 type="button"
// //                 onClick={() => setShowErrors(false)}
// //                 aria-label="Close validation errors"
// //                 style={{
// //                   border: 0,
// //                   background: "transparent",
// //                   cursor: "pointer",
// //                 }}
// //               >
// //                 <X size={22} />
// //               </button>
// //             </div>

// //             <div style={{ padding: 20, overflow: "auto" }}>
// //               <table
// //                 style={{
// //                   width: "100%",
// //                   borderCollapse: "collapse",
// //                   fontSize: 13,
// //                   textAlign: "left",
// //                 }}
// //               >
// //                 <thead>
// //                   <tr style={{ background: "#f9fafb" }}>
// //                     {["Excel Row", "Column", "Error Description"].map(
// //                       (heading) => (
// //                         <th
// //                           key={heading}
// //                           style={{
// //                             padding: 12,
// //                             borderBottom: "1px solid #ddd",
// //                           }}
// //                         >
// //                           {heading}
// //                         </th>
// //                       )
// //                     )}
// //                   </tr>
// //                 </thead>

// //                 <tbody>
// //                   {validationErrors.map((error, index) => (
// //                     <tr key={index}>
// //                       <td
// //                         style={{
// //                           padding: 12,
// //                           borderBottom: "1px solid #eee",
// //                         }}
// //                       >
// //                         {error.row ?? "-"}
// //                       </td>

// //                       <td
// //                         style={{
// //                           padding: 12,
// //                           borderBottom: "1px solid #eee",
// //                           fontWeight: 600,
// //                         }}
// //                       >
// //                         {error.column || "Row Validation"}
// //                       </td>

// //                       <td
// //                         style={{
// //                           padding: 12,
// //                           borderBottom: "1px solid #eee",
// //                           color: "#b42318",
// //                         }}
// //                       >
// //                         {error.message}
// //                       </td>
// //                     </tr>
// //                   ))}
// //                 </tbody>
// //               </table>
// //             </div>

// //             <div
// //               style={{
// //                 padding: 16,
// //                 borderTop: "1px solid #eee",
// //                 display: "flex",
// //                 justifyContent: "space-between",
// //                 alignItems: "center",
// //               }}
// //             >
// //               <span style={{ fontSize: 12, color: "#667085" }}>
// //                 Correct the errors in your original Excel file.
// //               </span>

// //               <button
// //                 type="button"
// //                 onClick={() => setShowErrors(false)}
// //                 style={{
// //                   background: "#111827",
// //                   color: "#fff",
// //                   border: 0,
// //                   borderRadius: 7,
// //                   padding: "10px 20px",
// //                   cursor: "pointer",
// //                 }}
// //               >
// //                 Close
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       )}
// //     </>
// //   );
// // }

// // export default BranchExcelImport;



// import React, { useRef, useState } from "react";
// import { FileUp, X, AlertTriangle, CheckCircle } from "lucide-react";

// const getToken = () =>
//   localStorage.getItem("token") ||
//   localStorage.getItem("authToken") ||
//   localStorage.getItem("access_token") ||
//   localStorage.getItem("accessToken") ||
//   "";

// function BranchExcelImport({
//   apiBase,
//   customerId,
//   onImported,
// }) {
//   const inputRef = useRef(null);

//   const [busy, setBusy] = useState(false);
//   const [message, setMessage] = useState("");
//   const [validationErrors, setValidationErrors] = useState([]);
//   const [showErrors, setShowErrors] = useState(false);

//   const importFile = async (event) => {
//     const file = event.target.files?.[0];
//     event.target.value = "";

//     if (!file) return;

//     setMessage("");
//     setValidationErrors([]);

//     if (!file.name.toLowerCase().endsWith(".xlsx")) {
//       setMessage("Please upload an .xlsx Excel workbook.");
//       return;
//     }

//     if (!customerId) {
//       setMessage("Please select a customer first.");
//       return;
//     }

//     const formData = new FormData();
//     formData.append("file", file);
//     formData.append("customer_id", customerId);

//     const token = getToken();

//     setBusy(true);
//     setMessage("Validating Excel rows...");

//     try {
//       const response = await fetch(
//         `${apiBase}/branches/import-excel/`,
//         {
//           method: "POST",
//           headers: {
//             ...(token
//               ? {
//                   Authorization: token.startsWith("Bearer ")
//                     ? token
//                     : `Bearer ${token}`,
//                 }
//               : {}),
//           },
//           body: formData,
//           cache: "no-store",
//         }
//       );

//       const result = await response.json().catch(() => ({}));

//       if (!response.ok) {
//         const errors = Array.isArray(result.errors)
//           ? result.errors.map((item) =>
//               typeof item === "string"
//                 ? { row: "-", column: "Excel", message: item }
//                 : item
//             )
//           : result.detail || result.file || result.customer_id
//             ? [{
//                 row: "-",
//                 column: "Excel",
//                 message: Array.isArray(result.detail)
//                   ? result.detail.join("; ")
//                   : typeof (result.detail || result.file || result.customer_id) === "object"
//                     ? JSON.stringify(result.detail || result.file || result.customer_id)
//                     : (result.detail || result.file || result.customer_id),
//               }]
//             : [];

//         if (errors.length > 0) {
//           setValidationErrors(errors);
//           setShowErrors(true);
//           setMessage(
//             result.message ||
//               "Validation failed. No branches were saved."
//           );
//         } else {
//           const details =
//             result.detail ||
//             result.message ||
//             result.file ||
//             result.customer_id ||
//             "Unable to validate Excel file.";

//           setMessage(
//             typeof details === "object"
//               ? JSON.stringify(details)
//               : details
//           );
//         }

//         return;
//       }

//       setMessage(
//         result.message ||
//           `Successfully imported ${result.imported_count || 0} branches.`
//       );

//       if (onImported) {
//         await onImported();
//       }
//     } catch (error) {
//       setMessage(error.message || "Unable to import Excel file.");
//     } finally {
//       setBusy(false);
//     }
//   };

//   return (
//     <>
//       <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
//         <input
//           ref={inputRef}
//           type="file"
//           accept=".xlsx"
//           onChange={importFile}
//           style={{ display: "none" }}
//         />

//         <button
//           type="button"
//           className="customer-style-action-btn"
//           onClick={() => inputRef.current?.click()}
//           disabled={busy || !customerId}
//         >
//           <FileUp size={16} />
//           {busy ? "Validating..." : "Import Excel"}
//         </button>
//       </div>

//       {message && (
//         <p
//           role="status"
//           style={{
//             color: message.includes("Successfully")
//               ? "#067647"
//               : "#b42318",
//             fontSize: 13,
//             marginTop: 8,
//           }}
//         >
//           {message}
//         </p>
//       )}

//       {showErrors && (
//         <div
//           onClick={() => setShowErrors(false)}
//           style={{
//             position: "fixed",
//             inset: 0,
//             background: "rgba(0,0,0,0.55)",
//             display: "flex",
//             justifyContent: "center",
//             alignItems: "center",
//             zIndex: 99999,
//             padding: 16,
//           }}
//         >
//           <div
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="branch-import-error-title"
//             onClick={(e) => e.stopPropagation()}
//             style={{
//               background: "#fff",
//               borderRadius: 12,
//               width: "100%",
//               maxWidth: 850,
//               maxHeight: "85vh",
//               display: "flex",
//               flexDirection: "column",
//               boxShadow: "0 15px 50px rgba(0,0,0,0.25)",
//             }}
//           >
//             <div
//               style={{
//                 padding: 20,
//                 borderBottom: "1px solid #eee",
//                 display: "flex",
//                 justifyContent: "space-between",
//                 alignItems: "center",
//                 gap: 12,
//               }}
//             >
//               <div>
//                 <h3
//                   id="branch-import-error-title"
//                   style={{
//                     margin: 0,
//                     color: "#b42318",
//                     display: "flex",
//                     alignItems: "center",
//                     gap: 8,
//                   }}
//                 >
//                   <AlertTriangle size={21} />
//                   Excel Validation Errors
//                 </h3>

//                 <p style={{ margin: "7px 0 0", color: "#667085" }}>
//                   {validationErrors.length} validation error(s) found.
//                   No branches were saved.
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setShowErrors(false)}
//                 aria-label="Close validation errors"
//                 style={{
//                   border: 0,
//                   background: "transparent",
//                   cursor: "pointer",
//                 }}
//               >
//                 <X size={22} />
//               </button>
//             </div>

//             <div style={{ padding: 20, overflow: "auto" }}>
//               <table
//                 style={{
//                   width: "100%",
//                   borderCollapse: "collapse",
//                   fontSize: 13,
//                   textAlign: "left",
//                 }}
//               >
//                 <thead>
//                   <tr style={{ background: "#f9fafb" }}>
//                     {["Excel Row", "Column", "Error Description"].map(
//                       (heading) => (
//                         <th
//                           key={heading}
//                           style={{
//                             padding: 12,
//                             borderBottom: "1px solid #ddd",
//                           }}
//                         >
//                           {heading}
//                         </th>
//                       )
//                     )}
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {validationErrors.map((error, index) => (
//                     <tr key={index}>
//                       <td
//                         style={{
//                           padding: 12,
//                           borderBottom: "1px solid #eee",
//                         }}
//                       >
//                         {error.row ?? "-"}
//                       </td>

//                       <td
//                         style={{
//                           padding: 12,
//                           borderBottom: "1px solid #eee",
//                           fontWeight: 600,
//                         }}
//                       >
//                         {error.column || "Row Validation"}
//                       </td>

//                       <td
//                         style={{
//                           padding: 12,
//                           borderBottom: "1px solid #eee",
//                           color: "#b42318",
//                         }}
//                       >
//                         {error.message}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>

//             <div
//               style={{
//                 padding: 16,
//                 borderTop: "1px solid #eee",
//                 display: "flex",
//                 justifyContent: "space-between",
//                 alignItems: "center",
//               }}
//             >
//               <span style={{ fontSize: 12, color: "#667085" }}>
//                 Correct the errors in your original Excel file.
//               </span>

//               <button
//                 type="button"
//                 onClick={() => setShowErrors(false)}
//                 style={{
//                   background: "#111827",
//                   color: "#fff",
//                   border: 0,
//                   borderRadius: 7,
//                   padding: "10px 20px",
//                   cursor: "pointer",
//                 }}
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

// export default BranchExcelImport;


import React, { useRef, useState, useCallback } from "react";
import { FileUp, X, AlertTriangle, UploadCloud, FileSpreadsheet } from "lucide-react";
import "./BranchExcelImport.css";

const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("authToken") ||
  localStorage.getItem("access_token") ||
  localStorage.getItem("accessToken") ||
  "";

function BranchExcelImport({ apiBase, customerId, onImported, open = false, onClose }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);
  const [showErrors, setShowErrors] = useState(false);

  const closeModal = () => {
    if (busy) return;
    setSelectedFile(null);
    setMessage("");
    setIsSuccess(false);
    onClose?.();
  };

  const chooseFile = (file) => {
    if (!file) return;
    setMessage("");
    setIsSuccess(false);
    setValidationErrors([]);
    if (!file.name.toLowerCase().endsWith(".xlsx")) {
      setSelectedFile(null);
      setMessage("Please upload an .xlsx Excel workbook.");
      return;
    }
    setSelectedFile(file);
  };

  const handleInputChange = (event) => {
    chooseFile(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files?.[0]);
  };

  const importFile = useCallback(async () => {
    if (!selectedFile) {
      setMessage("Please choose an Excel file first.");
      return;
    }
    if (!customerId) {
      setMessage("Please select a customer first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("customer_id", customerId);

    const token = getToken();
    setBusy(true);
    setMessage("Validating Excel rows...");
    setIsSuccess(false);

    try {
      const response = await fetch(`${apiBase}/branches/import-excel/`, {
        method: "POST",
        headers: {
          ...(token
            ? { Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}` }
            : {}),
        },
        body: formData,
        cache: "no-store",
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errors = Array.isArray(result.errors)
          ? result.errors.map((item) =>
              typeof item === "string"
                ? { row: "-", column: "Excel", message: item }
                : item
            )
          : result.detail || result.file || result.customer_id
            ? [{
                row: "-",
                column: "Excel",
                message: Array.isArray(result.detail)
                  ? result.detail.join("; ")
                  : typeof (result.detail || result.file || result.customer_id) === "object"
                    ? JSON.stringify(result.detail || result.file || result.customer_id)
                    : (result.detail || result.file || result.customer_id),
              }]
            : [];

        if (errors.length) {
          setValidationErrors(errors);
          // setShowErrors(true);
          setMessage(result.message || "Validation failed. No branches were saved.");
        } else {
          const details =
            result.detail || result.message || result.file || result.customer_id ||
            "Unable to validate Excel file.";
          setMessage(typeof details === "object" ? JSON.stringify(details) : details);
        }
        return;
      }

      setIsSuccess(true);
      setMessage(
        result.message || `Successfully imported ${result.imported_count || 0} branches.`
      );
      setSelectedFile(null);
      if (onImported) await onImported();
    } catch (error) {
      setMessage(error.message || "Unable to import Excel file.");
    } finally {
      setBusy(false);
    }
  }, [selectedFile, customerId, apiBase, onImported]);

  if (!open) return null;

  return (
    <>
      <div className="bei-overlay" onClick={closeModal}>
        <section
          className="bei-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bei-title"
          onClick={(event) => event.stopPropagation()}
        >
          <header className="bei-header">
            <div>
              <h2 id="bei-title">Import Branches</h2>
              <p>Upload an Excel workbook (.xlsx) to create branches in bulk.</p>
            </div>
            <button type="button" className="bei-icon-button" onClick={closeModal} disabled={busy} aria-label="Close import">
              <X size={21} />
            </button>
          </header>

          <div className="bei-body">
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={handleInputChange}
              hidden
            />

            <div
              className={`bei-dropzone ${dragging ? "is-dragging" : ""}`}
              onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <div className="bei-upload-icon"><UploadCloud size={28} /></div>
              <h3>Drag and drop your Excel file here</h3>
              <p>or</p>
              <button type="button" className="bei-browse-button" onClick={() => inputRef.current?.click()} disabled={busy}>
                <FileUp size={16} /> Browse files
              </button>
              <small>Supported format: .xlsx</small>
            </div>

            {selectedFile && (
              <div className="bei-file-row">
                <FileSpreadsheet size={21} />
                <div className="bei-file-details">
                  <strong>{selectedFile.name}</strong>
                  <span>{(selectedFile.size / 1024).toFixed(1)} KB</span>
                </div>
                <button type="button" className="bei-icon-button" onClick={() => setSelectedFile(null)} disabled={busy} aria-label="Remove selected file">
                  <X size={18} />
                </button>
              </div>
            )}

            {message && (
              <p className={`bei-message ${isSuccess ? "success" : "error"}`} role="status">
                {message}
              </p>
            )}

            {validationErrors.length > 0 && (
              <div className="bei-inline-errors">
                {/* <div className="bei-error-header">
                  <div>
                    <h3>
                      <AlertTriangle size={20} />
                      Excel Validation Errors
                    </h3>
                    <p>
                      {validationErrors.length} validation error(s) found.
                      No branches were saved.
                    </p>
                  </div>
                </div> */}

                <div className="bei-error-table-wrap">
                  <table className="bei-error-table">
                    <thead>
                      <tr>
                        <th>Excel Row</th>
                        <th>Column</th>
                        <th>Error Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {validationErrors.map((error, index) => (
                        <tr key={`${error.row}-${error.column}-${index}`}>
                          <td>{error.row ?? "-"}</td>
                          <td>
                            <strong>{error.column || "Row Validation"}</strong>
                          </td>
                          <td className="bei-error-description">
                            {error.message}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <footer className="bei-footer">
            <button type="button" className="bei-cancel-button" onClick={closeModal} disabled={busy}>Cancel</button>
            <button type="button" className="bei-import-button" onClick={importFile} disabled={busy || !selectedFile || !customerId}>
              <FileUp size={16} /> {busy ? "Validating..." : "Upload and Import"}
            </button>
          </footer>
        </section>
      </div>

      {showErrors && (
        <div className="bei-overlay bei-error-overlay" onClick={() => setShowErrors(false)}>
          <section
            className="bei-error-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="bei-error-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="bei-error-header">
              <div>
                <h3 id="bei-error-title"><AlertTriangle size={21} /> Excel Validation Errors</h3>
                <p>{validationErrors.length} validation error(s) found. No branches were saved.</p>
              </div>
              <button type="button" className="bei-icon-button" onClick={() => setShowErrors(false)} aria-label="Close validation errors">
                <X size={21} />
              </button>
            </header>
            <div className="bei-error-table-wrap">
              <table className="bei-error-table">
                <thead>
                  <tr><th>Excel Row</th><th>Column</th><th>Error Description</th></tr>
                </thead>
                <tbody>
                  {validationErrors.map((error, index) => (
                    <tr key={`${error.row}-${error.column}-${index}`}>
                      <td>{error.row ?? "-"}</td>
                      <td><strong>{error.column || "Row Validation"}</strong></td>
                      <td className="bei-error-description">{error.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <footer className="bei-error-footer">
              <span>Correct the errors in your original Excel file and upload it again.</span>
              <button type="button" className="bei-close-button" onClick={() => setShowErrors(false)}>Close</button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}

export default BranchExcelImport;
