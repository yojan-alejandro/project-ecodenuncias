// export async function agregarActividadAPI(radicado, actividad) {
//   try {
//     const res = await fetch(
//       `http://10.41.23.92:8000/api/denuncias/${radicado}/actividad/`,
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ actividad }),
//       }
//     );

//     return await res.json();
//   } catch (err) {
//     console.error("❌ Error agregando actividad:", err);
//     throw err;
//   }
// }
