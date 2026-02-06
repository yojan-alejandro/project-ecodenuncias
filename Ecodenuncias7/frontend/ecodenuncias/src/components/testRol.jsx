import React from "react";

const TestRol = () => {
  const rol = localStorage.getItem("rol");

  return (
    <div>
      <h1>TEST DE ROL</h1>
      <p>Rol detectado: <strong>{rol}</strong></p>

      {rol === "admin" && <p>👑 Vista de ADMIN</p>}
      {rol === "jefe" && <p>📊 Vista de JEFE</p>}
      {rol === "funcionario" && <p>🧑‍💼 Vista de FUNCIONARIO</p>}
      {!rol && <p>❌ No hay rol</p>}
    </div>
  );
};

export default TestRol;
