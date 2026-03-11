// import { chromium, Browser } from "playwright";
// import fs from "fs";
// import path from "path";

// interface AllureTest {
//   name: string;
//   fullName: string;
//   status: "passed" | "failed" | "broken" | "skipped";
//   labels?: Array<{ name: string; value: string }>;
// }

// export class PdfGenerator {
//   static async generate(): Promise<void> {
//     let browser: Browser | undefined;

//     try {
//       const resultsPath = path.resolve("allure-results");
//       if (!fs.existsSync(resultsPath)) {
//         throw new Error("Pasta allure-results não encontrada!");
//       }

//       const files = fs.readdirSync(resultsPath).filter((f) => f.endsWith(".json"));
//       const tests: AllureTest[] = [];

//       for (const file of files) {
//         const data = JSON.parse(fs.readFileSync(path.join(resultsPath, file), "utf-8"));
//         if (data.name && data.status) {
//           tests.push({
//             name: data.name,
//             fullName: data.fullName || data.name,
//             status: data.status,
//             labels: data.labels || [],
//           });
//         }
//       }

//       // resumo geral
//       const summary = { passed: 0, failed: 0, broken: 0, skipped: 0 };
//       tests.forEach((t) => {
//         if (summary[t.status] !== undefined) summary[t.status]++;
//       });

//       const totalTests = tests.length;

//       // dados por feature
//       const featuresMap: Record<string, AllureTest[]> = {};
//       tests.forEach((t) => {
//         const featureLabel = t.labels?.find((l) => l.name === "feature")?.value;
//         const feature = featureLabel ?? t.fullName.split(" ")[0];
//         if (!featuresMap[feature]) featuresMap[feature] = [];
//         featuresMap[feature].push(t);
//       });

//       // HTML com gráficos
//       let html = `
//       <html>
//       <head>
//         <meta charset="UTF-8">
//         <title>Dashboard de Testes</title>

//         <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

//         <style>
//           body { font-family: Arial, sans-serif; margin: 0; padding: 0; }
//           .header { text-align: center; padding: 30px; background: #2f3b52; color: white; }
//           .cards { display: flex; justify-content: space-around; margin: 20px; }
//           .card {
//             width: 22%;
//             padding: 20px;
//             border-radius: 8px;
//             color: white;
//             text-align: center;
//             font-size: 18px;
//             font-weight: bold;
//           }
//           .passed { background: #2ecc71; }
//           .failed { background: #e74c3c; }
//           .broken { background: #f39c12; }
//           .skipped { background: #7f8c8d; }
//           .section { margin: 40px 20px; }
//           canvas { display: block; margin: auto; }
//           table { width: 96%; border-collapse: collapse; margin: 20px auto; }
//           th, td { border: 1px solid #ccc; padding: 8px; font-size: 14px; }
//           th { background: #f0f0f0; }
//           footer { text-align: center; margin: 50px 0; font-size: 12px; color: #888; }
//         </style>
//       </head>
//       <body>

//         <div class="header">
//           <h1>Dashboard de Testes - Relatório</h1>
//           <p>Total de testes: ${totalTests}</p>
//         </div>

//         <div class="cards">
//           <div class="card passed">Passed: ${summary.passed}</div>
//           <div class="card failed">Failed: ${summary.failed}</div>
//           <div class="card broken">Broken: ${summary.broken}</div>
//           <div class="card skipped">Skipped: ${summary.skipped}</div>
//         </div>

//         <div class="section">
//           <h2 style="text-align:center;">Distribuição Geral de Status</h2>
//           <canvas id="generalChart" width="400" height="200"></canvas>
//         </div>
//       `;

//       html += `
//       <script>
//         const ctx = document.getElementById("generalChart").getContext("2d");
//         new Chart(ctx, {
//           type: "pie",
//           data: {
//             labels: ["Passed", "Failed", "Broken", "Skipped"],
//             datasets: [{
//               data: [${summary.passed}, ${summary.failed}, ${summary.broken}, ${summary.skipped}],
//               backgroundColor: ["#2ecc71", "#e74c3c", "#f39c12", "#7f8c8d"],
//             }],
//           },
//           options: {
//             plugins: { legend: { position: "bottom" } }
//           }
//         });
//       </script>
//       `;

//       // gráficos por feature
//       let chartIndex = 0;
//       for (const featureName of Object.keys(featuresMap)) {
//         const ftests = featuresMap[featureName];
//         const fsum = { passed: 0, failed: 0, broken: 0, skipped: 0 };
//         ftests.forEach((t) => { fsum[t.status]++; });

//         html += `
//           <div class="section">
//             <h2 style="text-align:center;">Feature: ${featureName}</h2>
//             <canvas id="featChart${chartIndex}" width="400" height="200"></canvas>
//           </div>

//           <script>
//             const ctx${chartIndex} = document.getElementById("featChart${chartIndex}").getContext("2d");
//             new Chart(ctx${chartIndex}, {
//               type: "bar",
//               data: {
//                 labels: ["Passed", "Failed", "Broken", "Skipped"],
//                 datasets: [{
//                   label: "${featureName}",
//                   data: [${fsum.passed}, ${fsum.failed}, ${fsum.broken}, ${fsum.skipped}],
//                   backgroundColor: ["#2ecc71", "#e74c3c", "#f39c12", "#7f8c8d"]
//                 }]
//               }
//             });
//           </script>
//         `;
//         chartIndex++;
//       }

//       // detalhe em tabela
//       html += `<div class="section"><h2 style="text-align:center;">Detalhes de Cenários</h2>`;
//       html += `<table><tr><th>Cenário</th><th>Status</th><th>Feature</th></tr>`;

//       tests.forEach((t) => {
//         const featLabel = t.labels?.find((l) => l.name === "feature")?.value ?? "";
//         html += `<tr>
//           <td>${t.name}</td>
//           <td>${t.status.toUpperCase()}</td>
//           <td>${featLabel}</td>
//         </tr>`;
//       });

//       html += `</table></div>`;

//       const timestamp = new Date().toLocaleString();
//       html += `<footer>Relatório gerado em ${timestamp}</footer>`;
//       html += `</body></html>`;

//       browser = await chromium.launch({ headless: true });
//       const page = await browser.newPage();

//       await page.setContent(html, { waitUntil: "networkidle" });

//       const pdfPath = path.resolve(
//         `pdf-report/dashboard-automacao-de-testes-${Date.now()}.pdf`
//       );
//       await page.pdf({ path: pdfPath, format: "A4", printBackground: true });

//       console.log("✅ PDF profissional gerado em:", pdfPath);

//     } catch (err) {
//       console.error("❌ Erro ao gerar o relatório:", err);
//     } finally {
//       await browser?.close();
//     }
//   }
// }

// (async () => {
//   await PdfGenerator.generate();
// })();




//Esse é o escolhido no momento

import { chromium, Browser } from "playwright";
import fs from "fs";
import path from "path";

// const date = Date.now();
// const format = new Date().toLocaleString('pt-BR', {hour12: false}).replace(',', "");

interface AllureTest {
  name: string;
  fullName: string;
  status: "passed" | "failed" | "broken" | "skipped";
  labels?: Array<{ name: string; value: string }>;
  start?: number; // timestamp opcional
}

export class PdfGenerator {
  static async generate(): Promise<void> {
    let browser: Browser | undefined;

    try {
      const resultsPath = path.resolve("allure-results");
      if (!fs.existsSync(resultsPath)) throw new Error("Pasta allure-results não encontrada!");

      const files = fs.readdirSync(resultsPath).filter(f => f.endsWith(".json"));
      const tests: AllureTest[] = [];

      for (const file of files) {
        const data = JSON.parse(fs.readFileSync(path.join(resultsPath, file), "utf-8"));
        if (data.name && data.status) {
          tests.push({
            name: data.name,
            fullName: data.fullName || data.name,
            status: data.status,
            labels: data.labels || [],
            start: data.start || Date.now()
          });
        }
      }

      const summary = { passed: 0, failed: 0, broken: 0, skipped: 0 };
      tests.forEach(t => { if (summary[t.status] !== undefined) summary[t.status]++; });
      const total = tests.length;

      // Agrupar por feature
      const featuresMap: Record<string, AllureTest[]> = {};
      tests.forEach(t => {
        const fLabel = t.labels?.find(l => l.name === "feature")?.value;
        const feature = fLabel ?? t.fullName.split(" ")[0];
        if (!featuresMap[feature]) featuresMap[feature] = [];
        featuresMap[feature].push(t);
      });

      // Timeline para gráfico de linhas
      const timelineMap: Record<string, { passed:number, failed:number, broken:number, skipped:number }> = {};
      tests.forEach(t => {
        const date = new Date(t.start!).toISOString().split("T")[0];
        if (!timelineMap[date]) timelineMap[date] = { passed:0, failed:0, broken:0, skipped:0 };
        timelineMap[date][t.status]++;
      });
      const timelineLabels = Object.keys(timelineMap).sort();
      const timelineData = {
        passed: timelineLabels.map(d => timelineMap[d].passed),
        failed: timelineLabels.map(d => timelineMap[d].failed),
        broken: timelineLabels.map(d => timelineMap[d].broken),
        skipped: timelineLabels.map(d => timelineMap[d].skipped),
      };

      // HTML do dashboard
      const html = `
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Dashboard Test Report</title>
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
          body { font-family: 'Poppins', sans-serif; background: #f7f9fc; margin:0; padding:0; }
          header { background: #293847; padding: 20px; text-align:center; color:white; }
          header h1 { margin:0; font-size:28px; }

          .container { padding: 20px; }

          .kpi-grid { display:flex; justify-content:space-between; gap:15px; margin-top:20px; flex-wrap:wrap; }
          .kpi-card { flex:1; background:white; border-radius:10px; padding:15px 20px; box-shadow:0 2px 8px rgba(0,0,0,0.1); text-align:center; min-width:120px; }
          .kpi-card h2 { margin:0; font-size:16px; color:#6b7280; }
          .kpi-card p { margin-top:6px; font-size:24px; font-weight:700; }
          .passed { color:#10b981; }
          .failed { color:#ef4444; }
          .broken { color:#f59e0b; }
          .skipped { color:#6b7280; }

          .charts { display:flex; gap:20px; margin-top:30px; }
          .charts canvas { background:white; border-radius:10px; padding:15px; box-shadow:0 2px 8px rgba(0,0,0,0.1); }
          #pieChart { flex:1.5; height:400px !important; }
          #lineChart { flex:2; height:400px !important; }

          table { width:100%; margin-top:30px; border-collapse:collapse; background:white; border-radius:8px; box-shadow:0 2px 8px rgba(0,0,0,0.1); overflow:hidden; }
          th, td { padding:10px; font-size:14px; border-bottom:1px solid #e5e7eb; }
          th { background:#f3f4f6; text-align:left; }
          td.passed { color:#10b981; font-weight:600; }
          td.failed { color:#ef4444; font-weight:600; }
          td.broken { color:#f59e0b; font-weight:600; }
          td.skipped { color:#6b7280; font-weight:600; }

          footer { text-align:center; margin-top:40px; padding:12px 0; font-size:12px; color:#7f8c8d; }

        </style>
      </head>
      <body>

        <header>
          <h1>Dashboard - Test Report</h1>
          <span>Report generated: ${new Date().toLocaleString() } </span>
        </header>

        <div class="container">
          <div class="kpi-grid">
            <div class="kpi-card"><h2>Total Tests</h2><p>${total}</p></div>
            <div class="kpi-card passed"><h2>Passed</h2><p>${summary.passed}</p></div>
            <div class="kpi-card failed"><h2>Failed</h2><p>${summary.failed}</p></div>
            <div class="kpi-card broken"><h2>Broken</h2><p>${summary.broken}</p></div>
            <div class="kpi-card skipped"><h2>Skipped</h2><p>${summary.skipped}</p></div>
          </div>

          <div class="charts">
            <canvas id="pieChart"></canvas>
            <canvas id="lineChart"></canvas>
          </div>

          <table>
            <tr><th>Scenarios</th><th>Status</th><th>Feature</th></tr>
            ${tests.map(t => {
              const feat = t.labels?.find(l => l.name === "feature")?.value ?? "";
              return `<tr><td>${t.name}</td><td class="${t.status}">${t.status.toUpperCase()}</td><td>${feat}</td></tr>`;
            }).join('')}
          </table>

        </div>

        <footer>Report generated ${new Date().toLocaleString()}</footer>

        <script>
          const ctxPie = document.getElementById("pieChart").getContext("2d");
          new Chart(ctxPie, {
            type:"pie",
            data:{
              labels:["Passed","Failed","Broken","Skipped"],
              datasets:[{ data:[${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],
                backgroundColor:["#07c284","#ef4444","#f89f04","#565758"] }]
            },
            options:{plugins:{legend:{position:"bottom", labels:{font:{size:16}}}}}
          });

          const ctxLine = document.getElementById("lineChart").getContext("2d");
          new Chart(ctxLine, {
            type:"line",
            data:{
              labels:[${timelineLabels.map(d => `"${d}"`).join(',')}],
              datasets:[
                { label:"Passed", data:[${timelineData.passed.join(',')}], borderColor:"#02c584", fill:false, tension:0.2 },
                { label:"Failed", data:[${timelineData.failed.join(',')}], borderColor:"#ef4444", fill:false, tension:0.2 },
                { label:"Broken", data:[${timelineData.broken.join(',')}], borderColor:"#f59e0b", fill:false, tension:0.2 },
                { label:"Skipped", data:[${timelineData.skipped.join(',')}], borderColor:"#606369", fill:false, tension:0.2 }
              ]
            },
            options:{plugins:{legend:{position:"bottom"}}, scales:{y:{beginAtZero:true}}}
          });
        </script>

      </body>
      </html>
      `;

      browser = await chromium.launch({ headless:true });
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil:"networkidle" });

      const pdfPath = path.resolve(`pdf-report/Dashboard-Test-Report-${Date.now()}.pdf`);
      await page.pdf({ path: pdfPath, format:"A4", printBackground:true });
      console.log("✅ PDF Dashboard Test Report gerado em:", pdfPath);

    } catch(err) {
      console.error("❌ Erro ao gerar o relatório:", err);
    } finally {
      await browser?.close();
    }
  }
}

// // // Rodar
// // (async ()=>{ await PdfGenerator.generate(); })();




// import { chromium, Browser } from "playwright";
// import fs from "fs";
// import path from "path";

// interface AllureTest {
//   name: string;
//   fullName: string;
//   status: "passed" | "failed" | "broken" | "skipped";
//   labels?: Array<{ name: string; value: string }>;
//   start?: number;
// }

// export class PdfGenerator {
//   static async generate(): Promise<void> {
//     let browser: Browser | undefined;

//     try {
//       const resultsPath = path.resolve("allure-results");
//       if (!fs.existsSync(resultsPath)) throw new Error("Pasta allure-results não encontrada!");

//       const files = fs.readdirSync(resultsPath).filter(f => f.endsWith(".json"));
//       const tests: AllureTest[] = [];

//       for (const file of files) {
//         const data = JSON.parse(fs.readFileSync(path.join(resultsPath, file), "utf-8"));
//         if (data.name && data.status) {
//           tests.push({
//             name: data.name,
//             fullName: data.fullName || data.name,
//             status: data.status,
//             labels: data.labels || [],
//             start: data.start || Date.now()
//           });
//         }
//       }

//       const summary = { passed: 0, failed: 0, broken: 0, skipped: 0 };
//       tests.forEach(t => { if (summary[t.status] !== undefined) summary[t.status]++; });
//       const total = tests.length;

//       const featuresMap: Record<string, AllureTest[]> = {};
//       tests.forEach(t => {
//         const fLabel = t.labels?.find(l => l.name === "feature")?.value;
//         const feature = fLabel ?? t.fullName.split(" ")[0];
//         if (!featuresMap[feature]) featuresMap[feature] = [];
//         featuresMap[feature].push(t);
//       });

//       const html = `
//       <html>
//       <head>
//         <meta charset="UTF-8">
//         <title>Relatório Executivo</title>
//         <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

//         <style>
//           @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');

//           body {
//             font-family: 'Poppins', sans-serif;
//             background: #ffffff;
//             padding: 0;
//             margin: 0;
//           }

//           header {
//             background: #123456;
//             color: white;
//             padding: 18px 0;
//             text-align: center;
//             font-size: 26px;
//             font-weight: 700;
//           }

//           .container {
//             padding: 20px;
//           }

//           /* KPI Cards */
//           .cards {
//             display: flex;
//             justify-content: space-between;
//             gap: 15px;
//             margin: 24px 0;
//           }
//           .card {
//             flex: 1;
//             background: #fafafa;
//             border-radius: 12px;
//             padding: 16px;
//             box-shadow: 0px 4px 12px rgba(0,0,0,0.08);
//             text-align: center;
//             border-left: 6px solid #4a90e2;
//           }
//           .card h2 {
//             margin: 0;
//             font-size: 18px;
//             font-weight: 600;
//             color: #333;
//           }
//           .card p {
//             font-size: 28px;
//             font-weight: 700;
//             margin: 8px 0;
//             color: #111;
//           }

//           /* Charts */
//           .charts {
//             display: flex;
//             gap: 24px;
//             margin-top: 28px;
//           }
//           .charts canvas {
//             flex: 1;
//             background: #ffffff;
//             border-radius: 12px;
//             padding: 12px;
//             box-shadow: 0px 4px 12px rgba(0,0,0,0.06);
//           }

//           /* Table */
//           table {
//             width: 100%;
//             border-collapse: collapse;
//             margin-top: 30px;
//             font-size: 14px;
//           }
//           th, td {
//             border-bottom: 1px solid #f8f8fc;
//             padding: 8px 12px;
//             text-align: left;
//           }
//           th {
//             background: #e4e4e4;
//             font-weight: 600;
//           }
//           .passed { color: #07e965; font-weight: 600 }
//           .failed { color: #f51b03; font-weight: 600 }
//           .broken { color: #fc7500; font-weight: 600 }
//           .skipped { color: #606666; font-weight: 600 }

//           footer {
//             text-align: center;
//             margin: 40px 0;
//             font-size: 12px;
//             color: #777;
//           }
//         </style>

//       </head>
//       <body>

//         <header>Relatório Executivo de Testes</header>

//         <div class="container">

//           <div class="cards">
//             <div class="card"><h2>Total de testes</h2><p>${total}</p></div>
//             <div class="card"><h2>Passed</h2><p>${summary.passed}</p></div>
//             <div class="card"><h2>Failed</h2><p>${summary.failed}</p></div>
//             <div class="card"><h2>Broken</h2><p>${summary.broken}</p></div>
//             <div class="card"><h2>Skipped</h2><p>${summary.skipped}</p></div>
//           </div>

//           <div class="charts">
//             <canvas id="pieChart"></canvas>
//             <canvas id="barChart"></canvas>
//           </div>

//           <table>
//             <tr><th>Cenário</th><th>Status</th><th>Feature</th></tr>
//             ${tests.map(t => {
//               const feat = t.labels?.find(l => l.name === "feature")?.value ?? "";
//               return `<tr><td>${t.name}</td><td class="${t.status}">${t.status.toUpperCase()}</td><td>${feat}</td></tr>`;
//             }).join('')}
//           </table>

//         </div>

//         <footer>Relatório gerado em ${new Date().toLocaleString()}</footer>

//         <script>
//           const pieCtx = document.getElementById("pieChart").getContext("2d");
//           new Chart(pieCtx, {
//             type: 'pie',
//             data: {
//               labels: ["Passed","Failed","Broken","Skipped"],
//               datasets: [{
//                 data: [${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],
//                 backgroundColor: ["#02f367","#ec240e","#fa7704","#3e4242"]
//               }]
//             },
//             options: { plugins: { legend: { position:'bottom' } } }
//           });

//           const barCtx = document.getElementById("barChart").getContext("2d");
//           new Chart(barCtx, {
//             type: 'bar',
//             data: {
//               labels: [${Object.keys(featuresMap).map(f => `"${f}"`).join(',')}],
//               datasets: [
//                 {
//                   label: "Passed",
//                   data: [${Object.values(featuresMap).map(f => f.filter(t => t.status === "passed").length).join(',')}],
//                   backgroundColor: "#00e05d"
//                 },
//                 {
//                   label: "Failed",
//                   data: [${Object.values(featuresMap).map(f => f.filter(t => t.status === "failed").length).join(',')}],
//                   backgroundColor: "#d31500"
//                 },
//                 {
//                   label: "Broken",
//                   data: [${Object.values(featuresMap).map(f => f.filter(t => t.status === "broken").length).join(',')}],
//                   backgroundColor: "#fa7602"
//                 }
//               ]
//             },
//             options: { plugins: { legend: { position:'bottom' } }, scales:{ y:{ beginAtZero:true } } }
//           });
//         </script>

//       </body>
//       </html>
//       `;

//       browser = await chromium.launch({ headless:true });
//       const page = await browser.newPage();
//       await page.setContent(html, { waitUntil:"networkidle" });

//       const pdfPath = path.resolve(`pdf-report/dashboard-pro-${Date.now()}.pdf`);
//       await page.pdf({ path: pdfPath, format:"A4", printBackground:true });

//       console.log("✅ PDF executivo gerado em:", pdfPath);

//     } catch (err) {
//       console.error("❌ Erro ao gerar o relatório:", err);
//     } finally {
//       await browser?.close();
//     }

//   }
// }

// // // Executar
// // (async()=>{ await PdfGenerator.generate(); })();

// import { chromium } from "playwright";
// import { promises as fs } from "fs";
// import path from "path";

// type Status = "passed" | "failed" | "broken" | "skipped";

// interface AllureTest {
//   name: string;
//   fullName: string;
//   status: Status;
//   labels?: { name: string; value: string }[];
//   start?: number;
// }

// export class PdfGenerator {

//   static async generate(): Promise<void> {

//     const resultsPath = path.resolve("allure-results");

//     try {

//       await fs.access(resultsPath);

//       const files = (await fs.readdir(resultsPath))
//         .filter(f => f.endsWith(".json"));

//       const tests: AllureTest[] = (
//         await Promise.all(
//           files.map(async file => {

//             const content = await fs.readFile(
//               path.join(resultsPath, file),
//               "utf-8"
//             );

//             const data = JSON.parse(content);

//             if (!data.name || !data.status) return null;

//             return {
//               name: data.name,
//               fullName: data.fullName ?? data.name,
//               status: data.status,
//               labels: data.labels ?? [],
//               start: data.start ?? Date.now()
//             } as AllureTest;

//           })
//         )
//       ).filter(Boolean) as AllureTest[];

//       const summary = tests.reduce(
//         (acc, t) => {
//           acc[t.status]++;
//           return acc;
//         },
//         { passed: 0, failed: 0, broken: 0, skipped: 0 }
//       );

//       const total = tests.length;

//       const featuresMap = tests.reduce<Record<string, AllureTest[]>>(
//         (acc, t) => {

//           const feature =
//             t.labels?.find(l => l.name === "feature")?.value ??
//             t.fullName.split(" ")[0];

//           acc[feature] ??= [];
//           acc[feature].push(t);

//           return acc;

//         },
//         {}
//       );

//       const html = this.buildHtml({ tests, summary, total, featuresMap });

//       const browser = await chromium.launch({ headless: true });
//       const page = await browser.newPage();

//       await page.setContent(html, { waitUntil: "networkidle" });

//       const pdfPath = path.resolve(`pdf-report/dashboard-${Date.now()}.pdf`);

//       await page.pdf({
//         path: pdfPath,
//         format: "A4",
//         printBackground: true
//       });

//       await browser.close();

//       console.log("✅ PDF gerado:", pdfPath);

//     } catch (err) {

//       console.error("❌ Erro ao gerar relatório:", err);

//     }

//   }

//   private static buildHtml({
//     tests,
//     summary,
//     total,
//     featuresMap
//   }: any) {

//     const successRate = total
//       ? Math.round((summary.passed / total) * 100)
//       : 0;

//     return `
// <html>

// <head>

// <meta charset="UTF-8"/>

// <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

// <style>

// @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

// body{
//   font-family:Inter;
//   margin:0;
//   background:#f3f6fb;
//   color:#1e293b;
// }

// header{
//   background:linear-gradient(90deg,#0f172a,#2563eb);
//   color:white;
//   padding:28px;
//   font-size:26px;
//   font-weight:700;
// }

// .container{
//   padding:36px;
// }

// /* CARDS */

// .cards{
//   display:grid;
//   grid-template-columns:repeat(5,1fr);
//   gap:22px;
// }

// .card{
//   background:white;
//   border-radius:14px;
//   padding:22px;
//   box-shadow:0 8px 20px rgba(0,0,0,0.08);
// }

// .card h3{
//   margin:0;
//   font-size:13px;
//   color:#64748b;
//   text-transform:uppercase;
//   letter-spacing:.6px;
// }

// .card p{
//   font-size:30px;
//   font-weight:700;
//   margin-top:8px;
// }

// .success{
//   background:linear-gradient(135deg,#22c55e,#16a34a);
//   color:white;
// }

// .success h3{
//   color:white;
// }

// /* CHARTS */

// .charts{
//   margin-top:40px;
//   display:grid;
//   grid-template-columns:350px 1fr;
//   gap:40px;
//   align-items:center;
// }

// .pieBox{
//   background:white;
//   padding:30px;
//   border-radius:14px;
//   box-shadow:0 8px 18px rgba(0,0,0,0.06);
//   display:flex;
//   justify-content:center;
// }

// #pieChart{
//   width:260px !important;
//   height:260px !important;
// }

// .barBox{
//   background:white;
//   padding:28px;
//   border-radius:14px;
//   box-shadow:0 8px 18px rgba(0,0,0,0.06);
// }

// #barChart{
//   height:320px !important;
// }

// /* TABLE */

// table{
//   margin-top:45px;
//   width:100%;
//   border-collapse:collapse;
//   background:white;
//   border-radius:12px;
//   overflow:hidden;
//   box-shadow:0 6px 14px rgba(0,0,0,0.05);
// }

// th{
//   background:#f1f5f9;
//   font-weight:600;
//   text-align:left;
//   padding:12px;
// }

// td{
//   padding:11px;
//   border-bottom:1px solid #f1f5f9;
// }

// tr:last-child td{
//   border-bottom:none;
// }

// .passed{color:#22c55e;font-weight:600}
// .failed{color:#ef4444;font-weight:600}
// .broken{color:#f97316;font-weight:600}
// .skipped{color:#64748b;font-weight:600}

// .footer{
//   margin-top:30px;
//   text-align:center;
//   color:#64748b;
//   font-size:12px;
// }

// </style>

// </head>

// <body>

// <header>Automated Test Dashboard</header>

// <div class="container">

// <div class="cards">

// <div class="card">
// <h3>Total Tests</h3>
// <p>${total}</p>
// </div>

// <div class="card">
// <h3>Passed</h3>
// <p>${summary.passed}</p>
// </div>

// <div class="card">
// <h3>Failed</h3>
// <p>${summary.failed}</p>
// </div>

// <div class="card">
// <h3>Broken</h3>
// <p>${summary.broken}</p>
// </div>

// <div class="card success">
// <h3>Success Rate</h3>
// <p>${successRate}%</p>
// </div>

// </div>

// <div class="charts">

// <div class="pieBox">
// <canvas id="pieChart"></canvas>
// </div>

// <div class="barBox">
// <canvas id="barChart"></canvas>
// </div>

// </div>

// <table>

// <tr>
// <th>Scenario</th>
// <th>Status</th>
// <th>Feature</th>
// </tr>

// ${tests.map((t: any) => {

//       const feat =
//         t.labels?.find((l: any) => l.name === "feature")?.value ?? "";

//       return `
// <tr>
// <td>${t.name}</td>
// <td class="${t.status}">${t.status.toUpperCase()}</td>
// <td>${feat}</td>
// </tr>
// `;

//     }).join("")}

// </table>

// <div class="footer">
// Generated ${new Date().toLocaleString()}
// </div>

// </div>

// <script>

// new Chart(document.getElementById("pieChart"),{

// type:"doughnut",

// data:{
// labels:["Passed","Failed","Broken","Skipped"],
// datasets:[{
// data:[
// ${summary.passed},
// ${summary.failed},
// ${summary.broken},
// ${summary.skipped}
// ],
// backgroundColor:[
// "#22c55e",
// "#ef4444",
// "#f97316",
// "#64748b"
// ],
// borderWidth:0
// }]
// },

// options:{
// cutout:"65%",
// plugins:{
// legend:{position:"bottom"}
// }
// }

// });

// new Chart(document.getElementById("barChart"),{

// type:"bar",

// data:{
// labels:[${Object.keys(featuresMap).map(f => `"${f}"`).join(",")}],

// datasets:[

// {
// label:"Passed",
// data:[
// ${Object.values(featuresMap).map((f: any) => f.filter((t: any) => t.status === "passed").length)}
// ],
// backgroundColor:"#22c55e",
// borderRadius:6
// },

// {
// label:"Failed",
// data:[
// ${Object.values(featuresMap).map((f: any) => f.filter((t: any) => t.status === "failed").length)}
// ],
// backgroundColor:"#ef4444",
// borderRadius:6
// }

// ]

// },

// options:{
// responsive:true,
// plugins:{legend:{position:"top"}},
// scales:{y:{beginAtZero:true}}
// }

// });

// </script>

// </body>

// </html>
// `;
//   }
// }


// import { chromium } from "playwright";
// import { promises as fs } from "fs";
// import path from "path";

// type Status = "passed" | "failed" | "broken" | "skipped";

// interface AllureTest {
//   name: string;
//   fullName: string;
//   status: Status;
//   labels?: { name: string; value: string }[];
// }

// export class PdfGenerator {

//   static async generate(): Promise<void> {

//     const resultsPath = path.resolve("allure-results");

//     const files = (await fs.readdir(resultsPath))
//       .filter(f => f.endsWith(".json"));

//     const tests: AllureTest[] = (
//       await Promise.all(
//         files.map(async file => {

//           const content = await fs.readFile(
//             path.join(resultsPath, file),
//             "utf-8"
//           );

//           const data = JSON.parse(content);

//           if (!data.name || !data.status) return null;

//           return {
//             name: data.name,
//             fullName: data.fullName ?? data.name,
//             status: data.status,
//             labels: data.labels ?? []
//           };

//         })
//       )
//     ).filter(Boolean) as AllureTest[];

//     const summary = tests.reduce(
//       (acc, t) => {
//         acc[t.status]++;
//         return acc;
//       },
//       { passed: 0, failed: 0, broken: 0, skipped: 0 }
//     );

//     const total = tests.length;

//     const html = this.buildHtml({ tests, summary, total });

//     const browser = await chromium.launch();
//     const page = await browser.newPage();

//     await page.setContent(html, { waitUntil: "networkidle" });

//     const pdfPath = path.resolve(`pdf-report/dashboard-${Date.now()}.pdf`);

//     await page.pdf({
//       path: pdfPath,
//       format: "A4",
//       printBackground: true
//     });

//     await browser.close();

//     console.log("PDF gerado:", pdfPath);
//   }

//   private static buildHtml({ tests, summary, total }: any) {

//     const successRate =
//       total ? Math.round((summary.passed / total) * 100) : 0;

//     return `
// <html>

// <head>

// <meta charset="UTF-8"/>

// <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

// <style>

// @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');

// body{
// margin:0;
// font-family:Inter;
// background:#f5f7fb;
// display:flex;
// }

// /* SIDEBAR */

// .sidebar{
// width:200px;
// background:#1e293b;
// color:white;
// padding:25px;
// }

// .sidebar h2{
// margin-top:0;
// font-size:20px;
// }

// .menu{
// margin-top:30px;
// }

// .menu div{
// margin:12px 0;
// opacity:.8;
// }

// /* MAIN */

// .main{
// flex:1;
// padding:30px;
// }

// /* HEADER */

// .header{
// font-size:24px;
// font-weight:700;
// margin-bottom:20px;
// }

// /* KPI CARDS */

// .cards{
// display:grid;
// grid-template-columns:repeat(4,1fr);
// gap:20px;
// margin-bottom:30px;
// }

// .card{
// background:white;
// padding:20px;
// border-radius:10px;
// box-shadow:0 4px 12px rgba(0,0,0,.06);
// }

// .card h3{
// margin:0;
// font-size:12px;
// color:#64748b;
// }

// .card p{
// font-size:26px;
// font-weight:700;
// margin-top:5px;
// }

// /* CHARTS */

// .charts{
// display:grid;
// grid-template-columns:300px 1fr;
// gap:30px;
// }

// .chartBox{
// background:white;
// padding:20px;
// border-radius:10px;
// box-shadow:0 4px 12px rgba(0,0,0,.06);
// }

// #pieChart{
// width:240px !important;
// height:240px !important;
// margin:auto;
// }

// /* TABLE */

// table{
// width:100%;
// margin-top:35px;
// border-collapse:collapse;
// background:white;
// border-radius:10px;
// overflow:hidden;
// }

// th{
// background:#f1f5f9;
// text-align:left;
// padding:12px;
// }

// td{
// padding:10px;
// border-bottom:1px solid #eee;
// }

// .passed{color:#22c55e}
// .failed{color:#ef4444}
// .broken{color:#f97316}
// .skipped{color:#64748b}

// </style>

// </head>

// <body>

// <div class="sidebar">

// <h2>QA Dashboard</h2>

// <div class="menu">
// <div>Overview</div>
// <div>Executions</div>
// <div>Features</div>
// <div>Reports</div>
// </div>

// </div>

// <div class="main">

// <div class="header">Test Automation Report</div>

// <div class="cards">

// <div class="card">
// <h3>Total Tests</h3>
// <p>${total}</p>
// </div>

// <div class="card">
// <h3>Passed</h3>
// <p>${summary.passed}</p>
// </div>

// <div class="card">
// <h3>Failed</h3>
// <p>${summary.failed}</p>
// </div>

// <div class="card">
// <h3>Success Rate</h3>
// <p>${successRate}%</p>
// </div>

// </div>

// <div class="charts">

// <div class="chartBox">
// <canvas id="pieChart"></canvas>
// </div>

// <div class="chartBox">
// <canvas id="barChart"></canvas>
// </div>

// </div>

// <table>

// <tr>
// <th>Scenario</th>
// <th>Status</th>
// <th>Feature</th>
// </tr>

// ${tests.map((t: any) => {

//       const feat =
//         t.labels?.find((l: any) => l.name === "feature")?.value ?? "";

//       return `
// <tr>
// <td>${t.name}</td>
// <td class="${t.status}">${t.status}</td>
// <td>${feat}</td>
// </tr>
// `;

//     }).join("")}

// </table>

// </div>

// <script>

// new Chart(document.getElementById("pieChart"),{

// type:"doughnut",

// data:{
// labels:["Passed","Failed","Broken","Skipped"],
// datasets:[{
// data:[
// ${summary.passed},
// ${summary.failed},
// ${summary.broken},
// ${summary.skipped}
// ],
// backgroundColor:[
// "#22c55e",
// "#ef4444",
// "#f97316",
// "#64748b"
// ]
// }]
// },

// options:{
// cutout:"60%",
// plugins:{legend:{position:"bottom"}}
// }

// });

// new Chart(document.getElementById("barChart"),{

// type:"bar",

// data:{
// labels:["Passed","Failed","Broken","Skipped"],
// datasets:[{
// data:[
// ${summary.passed},
// ${summary.failed},
// ${summary.broken},
// ${summary.skipped}
// ],
// backgroundColor:[
// "#22c55e",
// "#ef4444",
// "#f97316",
// "#64748b"
// ]
// }]
// },

// options:{
// plugins:{legend:{display:false}},
// scales:{y:{beginAtZero:true}}
// }

// });

// </script>

// </body>

// </html>
// `;
//   }
// }

// import { chromium } from "playwright";
// import { promises as fs } from "fs";
// import path from "path";

// type Status = "passed" | "failed" | "broken" | "skipped";

// const date = Date.now();

// const formatDate = new Date(date).toLocaleString('pt-BR', {hour12: false}).replace(',', '');

// interface AllureTest {
//   name: string;
//   fullName: string;
//   status: Status;
//   labels?: { name: string; value: string }[];
// }

// interface DashboardData {
//   tests: AllureTest[];
//   summary: {
//     passed: number;
//     failed: number;
//     broken: number;
//     skipped: number;
//   };
//   total: number;
//   successRate: number;
// }

// export class PdfGenerator {

//   static async generate(): Promise<void> {
//     const resultsPath = path.resolve("allure-results");

//     try {
//       // Verifica se a pasta existe
//       await fs.access(resultsPath);
//     } catch {
//       throw new Error("Pasta 'allure-results' não encontrada.");
//     }

//     const files = (await fs.readdir(resultsPath)).filter(f => f.endsWith(".json"));

//     const tests: AllureTest[] = (
//       await Promise.all(
//         files.map(async file => {
//           const content = await fs.readFile(path.join(resultsPath, file), "utf-8");
//           const data = JSON.parse(content);

//           if (!data.name || !data.status) return null;

//           return {
//             name: data.name,
//             fullName: data.fullName ?? data.name,
//             status: data.status,
//             labels: data.labels ?? []
//           };
//         })
//       )
//     ).filter(Boolean) as AllureTest[];

//     // Calcula resumo
//     const summary = tests.reduce(
//       (acc, t) => {
//         if (acc[t.status] !== undefined) acc[t.status]++;
//         return acc;
//       },
//       { passed: 0, failed: 0, broken: 0, skipped: 0 }
//     );

//     const total = tests.length;
//     const successRate = total ? Math.round((summary.passed / total) * 100) : 0;

//     const data: DashboardData = { tests, summary, total, successRate };

//     const html = this.buildHtml(data);

//     // Garante que a pasta de PDF exista
//     await fs.mkdir("pdf-report", { recursive: true });

//     const browser = await chromium.launch();
//     const page = await browser.newPage();

//     await page.setContent(html);
//     await page.waitForFunction(() => (window as any).Chart !== undefined);

//     const pdfPath = path.resolve(`pdf-report/dashboard-${Date.now()}.pdf`);

//     await page.pdf({ path: pdfPath, format: "A4", printBackground: true });

//     await browser.close();

//     console.log("✅ PDF gerado:", pdfPath);
//   }

//   private static buildHtml({ tests, summary, total, successRate }: DashboardData) {

//     // Gera as linhas da tabela separadamente
//     const rows = tests.map(t => {
//       const feat = t.labels?.find(l => l.name === "feature")?.value ?? "";
//       return `
// <tr>
// <td>${t.name}</td>
// <td class="${t.status}">${t.status}</td>
// <td>${feat}</td>
// </tr>`;
//     }).join("");

//     return `
// <!DOCTYPE html>
// <html>
// <head>
// <meta charset="UTF-8">
// <title>QA Dashboard</title>
// <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
// <style>
// body{font-family:Arial, Helvetica, sans-serif;margin:0;background:#f2f4f7;}
// .header{background:#1f2937;color:white;padding:20px;font-size:24px;font-weight:bold;}
// .dashboard{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:auto auto auto;gap:15px;padding:20px;}
// .box{background:white;border-radius:8px;padding:15px;box-shadow:0 3px 8px rgba(0,0,0,0.08);}
// .kpi{text-align:center;}
// .kpi h3{margin:0;font-size:12px;color:#6b7280;}
// .kpi p{font-size:28px;margin:6px 0;font-weight:bold;}
// .big{grid-column:span 2;}
// .tableBox{grid-column:span 4;}
// table{width:100%;border-collapse:collapse;font-size:12px;}
// th,td{padding:8px;border-bottom:1px solid #eee;text-align:left;}
// th{background:#f3f4f6;}
// .passed{color:#22c55e;font-weight:bold;}
// .failed{color:#ef4444;font-weight:bold;}
// .broken{color:#f97316;font-weight:bold;}
// .skipped{color:#6b7280;font-weight:bold;}
// canvas{width:100% !important;height:250px !important;}

// <!--format date css-->

// .kpi-card{
//   display:inline-flex;
//   align-items:center;
//   gap:10px;

//   padding:10px 14px;
//   border-radius:14px;

//   background:rgba(255, 255, 255, 0.94);
//   backdrop-filter:blur(8px);

//   border:1px solid rgba(0,0,0,0.06);
//   box-shadow:0 6px 16px rgba(0,0,0,0.08);

//   font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;

//   transition:all .2s ease;
// }

// .kpi-card:hover{
//   transform:translateY(-2px);
//   box-shadow:0 10px 24px rgba(0,0,0,0.12);
// }

// .kpi-icon{
//   font-size:16px;
// }

// .kpi-text{
//   display:flex;
//   flex-direction:column;
//   line-height:1.2;
// }

// .kpi-label{
//   font-size:10px;
//   text-transform:uppercase;
//   letter-spacing:.6px;
//   color:#6b7280;
//   font-weight:600;
// }

// .kpi-date{
//   font-size:12px;
//   font-weight:600;
//   color:#111827;
// }

// /* Dark mode automático */

// @media (prefers-color-scheme: dark){

//   .kpi-card{
//     background:rgba(30,30,30,0.6);
//     border:1px solid rgba(255,255,255,0.08);
//     box-shadow:0 6px 20px rgba(0,0,0,0.4);
//   }

//   .kpi-label{
//     color:#9ca3af;
//   }

//   .kpi-date{
//     color:#f9fafb;
//   }

// }

// </style>
// </head>
// <body>

// <div class="header">QA Automation Dashboard</div>

// <div class="kpi-card">
//   <div class="kpi-text">
//     <span class="kpi-label">Report generated</span>
//     <span class="kpi-date">${formatDate}</span>
//   </div>
// </div>

// <div class="dashboard">

// <div class="box kpi">
// <h3>Total Tests</h3>
// <p>${total}</p>
// </div>

// <div class="box kpi">
// <h3>Passed</h3>
// <p>${summary.passed}</p>
// </div>

// <div class="box kpi">
// <h3>Failed</h3>
// <p>${summary.failed}</p>
// </div>

// <div class="box kpi">
// <h3>Success Rate</h3>
// <p>${successRate}%</p>
// </div>

// <div class="box big">
// <canvas id="donut"></canvas>
// </div>

// <div class="box big">
// <canvas id="bar"></canvas>
// </div>

// <div class="box tableBox">
// <table>
// <tr>
// <th>Scenario</th>
// <th>Status</th>
// <th>Feature</th>
// </tr>
// ${rows}
// </table>
// </div>

// </div>

// <script>
// new Chart(document.getElementById("donut"),{
// type:"doughnut",
// data:{
// labels:["Passed","Failed","Broken","Skipped"],
// datasets:[{
// data:[${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],
// backgroundColor:["#22c55e","#ef4444","#f97316","#6b7280"]
// }]
// },
// options:{cutout:"60%"}
// });

// new Chart(document.getElementById("bar"),{
// type:"bar",
// data:{
// labels:["Passed","Failed","Broken","Skipped"],
// datasets:[{
// data:[${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],
// backgroundColor:["#22c55e","#ef4444","#f97316","#6b7280"]
// }]
// },
// options:{plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}
// });
// </script>

// </body>
// </html>
// `;
//   }
// }



// import { chromium } from "playwright";
// import { promises as fs } from "fs";
// import path from "path";

// type Status = "passed" | "failed" | "broken" | "skipped";

// const date = Date.now();
// const formatDate = new Date(date).toLocaleString('pt-BR', { hour12: false }).replace(',', '');

// interface AllureTest {
//   name: string;
//   fullName: string;
//   status: Status;
//   labels?: { name: string; value: string }[];
// }

// interface DashboardData {
//   tests: AllureTest[];
//   summary: {
//     passed: number;
//     failed: number;
//     broken: number;
//     skipped: number;
//   };
//   total: number;
//   successRate: number;
// }

// export class PdfGenerator {

//   static async generate(): Promise<void> {
//     const resultsPath = path.resolve("allure-results");

//     try {
//       await fs.access(resultsPath);
//     } catch {
//       throw new Error("Pasta 'allure-results' não encontrada.");
//     }

//     const files = (await fs.readdir(resultsPath)).filter(f => f.endsWith(".json"));

//     const tests: AllureTest[] = (
//       await Promise.all(
//         files.map(async file => {
//           const content = await fs.readFile(path.join(resultsPath, file), "utf-8");
//           const data = JSON.parse(content);

//           if (!data.name || !data.status) return null;

//           return {
//             name: data.name,
//             fullName: data.fullName ?? data.name,
//             status: data.status,
//             labels: data.labels ?? []
//           };
//         })
//       )
//     ).filter(Boolean) as AllureTest[];

//     const summary = tests.reduce(
//       (acc, t) => {
//         if (acc[t.status] !== undefined) acc[t.status]++;
//         return acc;
//       },
//       { passed: 0, failed: 0, broken: 0, skipped: 0 }
//     );

//     const total = tests.length;
//     const successRate = total ? Math.round((summary.passed / total) * 100) : 0;

//     const data: DashboardData = { tests, summary, total, successRate };

//     const html = this.buildHtml(data);

//     await fs.mkdir("pdf-report", { recursive: true });

//     const browser = await chromium.launch();
//     const page = await browser.newPage();

//     await page.setContent(html);
//     await page.waitForFunction(() => (window as any).Chart !== undefined);

//     const pdfPath = path.resolve(`pdf-report/dashboard-${Date.now()}.pdf`);

//     await page.pdf({ path: pdfPath, format: "A4", printBackground: true });

//     await browser.close();

//     console.log("✅ PDF gerado:", pdfPath);
//   }

//   private static buildHtml({ tests, summary, total, successRate }: DashboardData) {

//     const rows = tests.map(t => {
//       const feat = t.labels?.find(l => l.name === "feature")?.value ?? "";
//       return `
// <tr>
// <td>${t.name}</td>
// <td class="${t.status}">${t.status}</td>
// <td>${feat}</td>
// </tr>`;
//     }).join("");

//     return `
// <!DOCTYPE html>
// <html>
// <head>
// <meta charset="UTF-8">
// <title>QA Automation Dashboard</title>
// <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
// <style>
// body{margin:0;font-family:system-ui;background:#f5f6fa;display:flex;}
// .sidebar{width:220px;background:#111827;color:white;padding:25px;min-height:100vh;}
// .sidebar h1{font-size:18px;margin-bottom:40px;}
// .sidebar .menu{font-size:13px;opacity:.8;line-height:28px;}
// .main{flex:1;padding:20px 30px;}
// .topbar{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;}
// .report-date{font-size:12px;background:white;padding:8px 14px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,.08);}
// .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:15px;margin-bottom:20px;}
// .kpi{background:white;border-radius:10px;padding:18px;box-shadow:0 4px 10px rgba(0,0,0,.06);}
// .kpi h3{margin:0;font-size:11px;color:#6b7280;}
// .kpi p{font-size:26px;font-weight:bold;margin-top:6px;}
// .charts{display:grid;grid-template-columns:2fr 1fr;gap:20px;margin-bottom:20px;}
// .chartBox{background:white;padding:20px;border-radius:10px;box-shadow:0 4px 10px rgba(0,0,0,.06);}
// .smallCharts{display:grid;grid-template-rows:1fr 1fr;gap:20px;}
// table{width:100%;border-collapse:collapse;font-size:12px;}
// th,td{padding:10px;border-bottom:1px solid #eee;}
// th{background:#f3f4f6;text-align:left;}
// .passed{color:#22c55e;font-weight:bold}
// .failed{color:#ef4444;font-weight:bold}
// .broken{color:#f97316;font-weight:bold}
// .skipped{color:#6b7280;font-weight:bold}
// </style>
// </head>

// <body>

// <div class="sidebar">
// <h1>QA Dashboard</h1>
// <div class="menu">
// Overview<br>
// Test Analytics<br>
// Automation Results<br>
// Execution History<br>
// Reports
// </div>
// </div>

// <div class="main">
// <div class="topbar">
// <h2>Automation Test Analytics</h2>
// <div class="report-date">Report generated: ${formatDate}</div>
// </div>

// <div class="kpis">
// <div class="kpi"><h3>Total Tests</h3><p>${total}</p></div>
// <div class="kpi"><h3>Passed</h3><p style="color:#22c55e">${summary.passed}</p></div>
// <div class="kpi"><h3>Failed</h3><p style="color:#ef4444">${summary.failed}</p></div>
// <div class="kpi"><h3>Success Rate</h3><p>${successRate}%</p></div>
// </div>

// <div class="charts">
// <div class="chartBox">
// <h3>Test Results Overview</h3>
// <canvas id="bar"></canvas>
// </div>
// <div class="smallCharts">
// <div class="chartBox">
// <h3>Status Distribution</h3>
// <canvas id="donut"></canvas>
// </div>
// <div class="chartBox">
// <h3>Execution Health</h3>
// <canvas id="health"></canvas>
// </div>
// </div>
// </div>

// <div class="chartBox">
// <h3>Test Scenarios</h3>
// <table>
// <tr><th>Scenario</th><th>Status</th><th>Feature</th></tr>
// ${rows}
// </table>
// </div>

// </div>

// <script>
// new Chart(document.getElementById("bar"),{
// type:"bar",
// data:{
// labels:["Passed","Failed","Broken","Skipped"],
// datasets:[{data:[${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],backgroundColor:["#22c55e","#ef4444","#f97316","#6b7280"]}]
// },
// options:{plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}
// });

// new Chart(document.getElementById("donut"),{
// type:"doughnut",
// data:{
// labels:["Passed","Failed","Broken","Skipped"],
// datasets:[{data:[${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],backgroundColor:["#22c55e","#ef4444","#f97316","#6b7280"]}]
// }
// });

// new Chart(document.getElementById("health"),{
// type:"pie",
// data:{
// labels:["Success","Issues"],
// datasets:[{data:[${successRate},${100-successRate}],backgroundColor:["#22c55e","#ef4444"]}]
// }
// });
// </script>

// </body>
// </html>
// `;
//   }
// }


// import { chromium } from "playwright";
// import { promises as fs } from "fs";
// import path from "path";

// type Status = "passed" | "failed" | "broken" | "skipped";

// const date = Date.now();
// const formatDate = new Date(date)
//   .toLocaleString('pt-BR', { hour12: false })
//   .replace(',', '');

// interface AllureTest {
//   name: string;
//   fullName: string;
//   status: Status;
//   labels?: { name: string; value: string }[];
// }

// interface DashboardData {
//   tests: AllureTest[];
//   summary: {
//     passed: number;
//     failed: number;
//     broken: number;
//     skipped: number;
//   };
//   total: number;
//   successRate: number;
// }

// export class PdfGenerator {

//   static async generate(): Promise<void> {
//     const resultsPath = path.resolve("allure-results");

//     try {
//       await fs.access(resultsPath);
//     } catch {
//       throw new Error("Pasta 'allure-results' não encontrada.");
//     }

//     const files = (await fs.readdir(resultsPath)).filter(f => f.endsWith(".json"));

//     const tests: AllureTest[] = (
//       await Promise.all(
//         files.map(async file => {
//           const content = await fs.readFile(path.join(resultsPath, file), "utf-8");
//           const data = JSON.parse(content);
//           if (!data.name || !data.status) return null;

//           return {
//             name: data.name,
//             fullName: data.fullName ?? data.name,
//             status: data.status,
//             labels: data.labels ?? []
//           };
//         })
//       )
//     ).filter(Boolean) as AllureTest[];

//     const summary = tests.reduce(
//       (acc, t) => {
//         if (acc[t.status] !== undefined) acc[t.status]++;
//         return acc;
//       },
//       { passed: 0, failed: 0, broken: 0, skipped: 0 }
//     );

//     const total = tests.length;
//     const successRate = total ? Math.round((summary.passed / total) * 100) : 0;

//     const data: DashboardData = { tests, summary, total, successRate };
//     const html = this.buildHtml(data);

//     await fs.mkdir("pdf-report", { recursive: true });

//     const browser = await chromium.launch();
//     const page = await browser.newPage();

//     await page.setContent(html);
//     await page.waitForFunction(() => (window as any).Chart !== undefined);

//     const pdfPath = path.resolve(`pdf-report/dashboard-${Date.now()}.pdf`);
//     await page.pdf({ path: pdfPath, format: "A4", printBackground: true });

//     await browser.close();
//     console.log("✅ PDF gerado:", pdfPath);
//   }

//   private static buildHtml({ tests, summary, total, successRate }: DashboardData) {
//     const rows = tests.map(t => {
//       const feat = t.labels?.find(l => l.name === "feature")?.value ?? "";
//       return `
// <tr>
// <td>${t.name}</td>
// <td class="${t.status}">${t.status}</td>
// <td>${feat}</td>
// </tr>`;
//     }).join("");

//     return `
// <!DOCTYPE html>
// <html>
// <head>
// <meta charset="UTF-8">
// <title>QA Automation Dashboard</title>
// <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
// <style>
// body {margin:0;font-family:system-ui;background:#f5f6fa;display:flex;}
// .sidebar {width:220px;background:#111827;color:white;padding:25px;min-height:100vh;}
// .sidebar h1 {font-size:18px;margin-bottom:40px;}
// .sidebar .menu {font-size:13px;opacity:.8;line-height:28px;}
// .main {flex:1;padding:20px 30px;}
// .topbar {display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;}
// .report-date {font-size:12px;background:white;padding:8px 14px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,.08);}
// .kpis {display:grid;grid-template-columns:repeat(4,1fr);gap:15px;margin-bottom:20px;}
// .kpi-card {display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;border-radius:12px;color:white;font-weight:600;box-shadow:0 4px 12px rgba(0,0,0,0.1);transition:all .3s;}
// .kpi-card:hover {transform:translateY(-4px);box-shadow:0 8px 24px rgba(0,0,0,0.15);}
// .kpi-icon {font-size:20px;margin-bottom:6px;}
// .kpi-label {font-size:12px;text-transform:uppercase;opacity:.8;}
// .kpi-value {font-size:22px;font-weight:700;margin-top:4px;}
// .charts {display:grid;grid-template-columns:2fr 1fr;gap:20px;margin-bottom:20px;}
// .chartBox {background:white;padding:20px;border-radius:10px;box-shadow:0 4px 10px rgba(0,0,0,.06);}
// .smallCharts {display:grid;grid-template-rows:1fr 1fr;gap:20px;}
// table {width:100%;border-collapse:collapse;font-size:12px;}
// th,td {padding:10px;border-bottom:1px solid #eee;}
// th {background:#f3f4f6;text-align:left;}
// .passed {color:#22c55e;font-weight:bold;}
// .failed {color:#ef4444;font-weight:bold;}
// .broken {color:#f97316;font-weight:bold;}
// .skipped {color:#6b7280;font-weight:bold;}
// </style>
// </head>
// <body>

// <div class="sidebar">
// <h1>QA Dashboard</h1>
// <div class="menu">
// Overview<br>
// Test Analytics<br>
// Automation Results<br>
// Execution History<br>
// Reports
// </div>
// </div>

// <div class="main">
// <div class="topbar">
// <h2>Automation Test Analytics</h2>
// <div class="report-date">Report generated: ${formatDate}</div>
// </div>

// <div class="kpis">
// <div class="kpi-card" style="background:#3b82f6;"><div class="kpi-icon">🧪</div><div class="kpi-label">Total Tests</div><div class="kpi-value">${total}</div></div>
// <div class="kpi-card" style="background:#22c55e;"><div class="kpi-icon">✅</div><div class="kpi-label">Passed</div><div class="kpi-value">${summary.passed}</div></div>
// <div class="kpi-card" style="background:#ef4444;"><div class="kpi-icon">❌</div><div class="kpi-label">Failed</div><div class="kpi-value">${summary.failed}</div></div>
// <div class="kpi-card" style="background:#f97316;"><div class="kpi-icon">⚠️</div><div class="kpi-label">Success Rate</div><div class="kpi-value">${successRate}%</div></div>
// </div>

// <div class="charts">
// <div class="chartBox">
// <h3>Test Results Overview</h3>
// <canvas id="bar"></canvas>
// </div>
// <div class="smallCharts">
// <div class="chartBox">
// <h3>Status Distribution</h3>
// <canvas id="donut"></canvas>
// </div>
// <div class="chartBox">
// <h3>Execution Health</h3>
// <canvas id="health"></canvas>
// </div>
// </div>
// </div>

// <div class="chartBox">
// <h3>Test Scenarios</h3>
// <table>
// <tr><th>Scenario</th><th>Status</th><th>Feature</th></tr>
// ${rows}
// </table>
// </div>

// </div>

// <script>
// new Chart(document.getElementById("bar"),{
// type:"bar",
// data:{
// labels:["Passed","Failed","Broken","Skipped"],
// datasets:[{data:[${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],
// backgroundColor:["#22c55e","#ef4444","#f97316","#6b7280"]}]
// },
// options:{plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}
// });

// new Chart(document.getElementById("donut"),{
// type:"doughnut",
// data:{
// labels:["Passed","Failed","Broken","Skipped"],
// datasets:[{data:[${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],
// backgroundColor:["#22c55e","#ef4444","#f97316","#6b7280"]}]
// }
// });

// new Chart(document.getElementById("health"),{
// type:"pie",
// data:{
// labels:["Success","Issues"],
// datasets:[{data:[${successRate},${100-successRate}],
// backgroundColor:["#22c55e","#ef4444"]}]
// }
// });
// </script>

// </body>
// </html>
// `;
//   }
// }


// import { chromium, Browser } from "playwright";
// import fs from "fs";
// import path from "path";

// interface AllureTest {
//   name: string;
//   fullName: string;
//   status: "passed" | "failed" | "broken" | "skipped";
//   labels?: Array<{ name: string; value: string }>;
//   start?: number; 
// }

// export class PdfGenerator {
//   static async generate(): Promise<void> {
//     let browser: Browser | undefined;

//     try {
//       const resultsPath = path.resolve("allure-results");
//       if (!fs.existsSync(resultsPath)) throw new Error("Pasta allure-results não encontrada!");

//       const files = fs.readdirSync(resultsPath).filter(f => f.endsWith(".json"));
//       const tests: AllureTest[] = [];

//       for (const file of files) {
//         const data = JSON.parse(fs.readFileSync(path.join(resultsPath, file), "utf-8"));
//         if (data.name && data.status) {
//           tests.push({
//             name: data.name,
//             fullName: data.fullName || data.name,
//             status: data.status,
//             labels: data.labels || [],
//             start: data.start || Date.now()
//           });
//         }
//       }

//       const summary = { passed: 0, failed: 0, broken: 0, skipped: 0 };
//       tests.forEach(t => { if (summary[t.status] !== undefined) summary[t.status]++; });
//       const total = tests.length;

//       // Timeline para gráfico de linhas
//       const timelineMap: Record<string, { passed:number, failed:number, broken:number, skipped:number }> = {};
//       tests.forEach(t => {
//         const date = new Date(t.start!).toISOString().split("T")[0];
//         if (!timelineMap[date]) timelineMap[date] = { passed:0, failed:0, broken:0, skipped:0 };
//         timelineMap[date][t.status]++;
//       });
//       const timelineLabels = Object.keys(timelineMap).sort();
//       const timelineData = {
//         passed: timelineLabels.map(d => timelineMap[d].passed),
//         failed: timelineLabels.map(d => timelineMap[d].failed),
//         broken: timelineLabels.map(d => timelineMap[d].broken),
//         skipped: timelineLabels.map(d => timelineMap[d].skipped),
//       };

//       // HTML moderno executivo
//       const html = `
//       <html>
//       <head>
//         <meta charset="UTF-8">
//         <title>Executive Test Dashboard</title>
//         <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
//         <style>
//           @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
//           body { font-family: 'Poppins', sans-serif; margin:0; background:#f4f6f8; }
//           header { background:#1f2937; color:white; padding:25px; text-align:center; }
//           header h1 { margin:0; font-size:28px; font-weight:700; }
//           header span { font-weight:400; font-size:14px; color:#d1d5db; }

//           .container { padding:25px; }
//           .kpi-grid { display:flex; gap:15px; flex-wrap:wrap; margin-top:20px; }
//           .kpi-card { flex:1; min-width:140px; background:white; border-radius:12px; padding:20px; text-align:center;
//                       box-shadow:0 6px 18px rgba(0,0,0,0.08); transition:all .3s; cursor:default; }
//           .kpi-card:hover { transform:translateY(-3px); box-shadow:0 10px 24px rgba(0,0,0,0.12); }
//           .kpi-label { font-size:12px; color:#6b7280; text-transform:uppercase; letter-spacing:.5px; }
//           .kpi-value { font-size:26px; font-weight:700; margin-top:8px; }
//           .passed { color:#10b981; }
//           .failed { color:#ef4444; }
//           .broken { color:#f59e0b; }
//           .skipped { color:#6b7280; }

//           .charts { display:flex; gap:20px; margin-top:35px; flex-wrap:wrap; }
//           .charts canvas { background:white; border-radius:12px; padding:20px; box-shadow:0 6px 18px rgba(0,0,0,0.08); }
//           #pieChart { flex:1.2; height:400px !important; }
//           #lineChart { flex:2; height:400px !important; }

//           table { width:100%; margin-top:35px; border-collapse:collapse; background:white; border-radius:12px;
//                   box-shadow:0 6px 18px rgba(0,0,0,0.08); overflow:hidden; }
//           th, td { padding:12px; font-size:14px; border-bottom:1px solid #e5e7eb; }
//           th { background:#f3f4f6; text-align:left; }
//           td.passed { color:#10b981; font-weight:600; }
//           td.failed { color:#ef4444; font-weight:600; }
//           td.broken { color:#f59e0b; font-weight:600; }
//           td.skipped { color:#6b7280; font-weight:600; }

//           footer { text-align:center; margin-top:40px; padding:15px 0; font-size:12px; color:#7f8c8d; }
//         </style>
//       </head>
//       <body>

//         <header>
//           <h1>Executive Test Dashboard</h1>
//           <span>Report generated: ${new Date().toLocaleString()}</span>
//         </header>

//         <div class="container">
//           <div class="kpi-grid">
//             <div class="kpi-card"><div class="kpi-label">Total Tests</div><div class="kpi-value">${total}</div></div>
//             <div class="kpi-card passed"><div class="kpi-label">Passed</div><div class="kpi-value">${summary.passed}</div></div>
//             <div class="kpi-card failed"><div class="kpi-label">Failed</div><div class="kpi-value">${summary.failed}</div></div>
//             <div class="kpi-card broken"><div class="kpi-label">Broken</div><div class="kpi-value">${summary.broken}</div></div>
//             <div class="kpi-card skipped"><div class="kpi-label">Skipped</div><div class="kpi-value">${summary.skipped}</div></div>
//           </div>

//           <div class="charts">
//             <canvas id="pieChart"></canvas>
//             <canvas id="lineChart"></canvas>
//           </div>

//           <table>
//             <tr><th>Scenario</th><th>Status</th><th>Feature</th></tr>
//             ${tests.map(t => {
//               const feat = t.labels?.find(l => l.name === "feature")?.value ?? "";
//               return `<tr><td>${t.name}</td><td class="${t.status}">${t.status.toUpperCase()}</td><td>${feat}</td></tr>`;
//             }).join('')}
//           </table>

//         </div>

//         <footer>Report generated: ${new Date().toLocaleString()}</footer>

//         <script>
//           const ctxPie = document.getElementById("pieChart").getContext("2d");
//           new Chart(ctxPie, {
//             type:"pie",
//             data:{
//               labels:["Passed","Failed","Broken","Skipped"],
//               datasets:[{ 
//                 data:[${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],
//                 backgroundColor:["#07c284","#ef4444","#f89f04","#565758"]
//               }]
//             },
//             options:{ plugins:{ legend:{ position:"bottom", labels:{ font:{size:16} } } } }
//           });

//           const ctxLine = document.getElementById("lineChart").getContext("2d");
//           new Chart(ctxLine, {
//             type:"line",
//             data:{
//               labels:[${timelineLabels.map(d => `"${d}"`).join(',')}],
//               datasets:[
//                 { label:"Passed", data:[${timelineData.passed.join(',')}], borderColor:"#02c584", fill:false, tension:0.2 },
//                 { label:"Failed", data:[${timelineData.failed.join(',')}], borderColor:"#ef4444", fill:false, tension:0.2 },
//                 { label:"Broken", data:[${timelineData.broken.join(',')}], borderColor:"#f59e0b", fill:false, tension:0.2 },
//                 { label:"Skipped", data:[${timelineData.skipped.join(',')}], borderColor:"#606369", fill:false, tension:0.2 }
//               ]
//             },
//             options:{ plugins:{ legend:{ position:"bottom" } }, scales:{ y:{ beginAtZero:true } } }
//           });
//         </script>

//       </body>
//       </html>
//       `;

//       browser = await chromium.launch({ headless:true });
//       const page = await browser.newPage();
//       await page.setContent(html, { waitUntil:"networkidle" });

//       const pdfPath = path.resolve(`pdf-report/Executive-Dashboard-${Date.now()}.pdf`);
//       await page.pdf({ path: pdfPath, format:"A4", printBackground:true });
//       console.log("✅ PDF gerado em:", pdfPath);

//     } catch(err) {
//       console.error("❌ Erro ao gerar o relatório:", err);
//     } finally {
//       await browser?.close();
//     }
//   }
// }



// import { chromium, Browser } from "playwright";
// import fs from "fs";
// import path from "path";

// interface AllureTest {
//   name: string;
//   fullName: string;
//   status: "passed" | "failed" | "broken" | "skipped";
//   labels?: Array<{ name: string; value: string }>;
//   start?: number; 
// }

// export class PdfGenerator {
//   static async generate(): Promise<void> {
//     let browser: Browser | undefined;

//     try {
//       const resultsPath = path.resolve("allure-results");
//       if (!fs.existsSync(resultsPath)) throw new Error("Pasta allure-results não encontrada!");

//       const files = fs.readdirSync(resultsPath).filter(f => f.endsWith(".json"));
//       const tests: AllureTest[] = [];

//       for (const file of files) {
//         const data = JSON.parse(fs.readFileSync(path.join(resultsPath, file), "utf-8"));
//         if (data.name && data.status) {
//           tests.push({
//             name: data.name,
//             fullName: data.fullName || data.name,
//             status: data.status,
//             labels: data.labels || [],
//             start: data.start || Date.now()
//           });
//         }
//       }

//       const summary = { passed: 0, failed: 0, broken: 0, skipped: 0 };
//       tests.forEach(t => { if (summary[t.status] !== undefined) summary[t.status]++; });
//       const total = tests.length;

//       // Timeline para gráfico de linhas
//       const timelineMap: Record<string, { passed:number, failed:number, broken:number, skipped:number }> = {};
//       tests.forEach(t => {
//         const date = new Date(t.start!).toISOString().split("T")[0];
//         if (!timelineMap[date]) timelineMap[date] = { passed:0, failed:0, broken:0, skipped:0 };
//         timelineMap[date][t.status]++;
//       });
//       const timelineLabels = Object.keys(timelineMap).sort();
//       const timelineData = {
//         passed: timelineLabels.map(d => timelineMap[d].passed),
//         failed: timelineLabels.map(d => timelineMap[d].failed),
//         broken: timelineLabels.map(d => timelineMap[d].broken),
//         skipped: timelineLabels.map(d => timelineMap[d].skipped),
//       };

//       const html = `
// <!DOCTYPE html>
// <html>
// <head>
// <meta charset="UTF-8">
// <title>Executive Test Dashboard</title>
// <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
// <style>
// @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
// body { font-family:'Poppins', sans-serif; margin:0; background:#f4f6f8; }
// header { background:#1f2937; color:white; padding:25px; text-align:center; }
// header h1 { margin:0; font-size:28px; font-weight:700; }
// header span { font-weight:400; font-size:14px; color:#d1d5db; }
// .container { padding:25px; }
// .kpi-grid { display:flex; gap:15px; flex-wrap:wrap; margin-top:20px; }
// .kpi-card { flex:1; min-width:140px; background:white; border-radius:12px; padding:20px; text-align:center;
//             box-shadow:0 6px 18px rgba(0,0,0,0.08); transition:all .3s; cursor:default; }
// .kpi-card:hover { transform:translateY(-3px); box-shadow:0 10px 24px rgba(0,0,0,0.12); }
// .kpi-label { font-size:12px; color:#6b7280; text-transform:uppercase; letter-spacing:.5px; }
// .kpi-value { font-size:26px; font-weight:700; margin-top:8px; }
// .passed { color:#10b981; }
// .failed { color:#ef4444; }
// .broken { color:#f59e0b; }
// .skipped { color:#6b7280; }

// .charts { display:flex; gap:20px; margin-top:25px; flex-wrap:wrap; }
// .charts canvas { background:white; border-radius:12px; padding:20px; box-shadow:0 6px 18px rgba(0,0,0,0.08); }
// #lineChart { flex:2; height:400px !important; }
// #pieChart { flex:1.2; height:400px !important; }

// table { width:100%; margin-top:25px; border-collapse:collapse; background:white; border-radius:12px;
//         box-shadow:0 6px 14px rgba(0,0,0,0.08); overflow:hidden; }
// th, td { padding:12px; font-size:14px; border-bottom:1px solid #e5e7eb; }
// th { background:#f3f4f6; text-align:left; }
// td.passed { color:#10b981; font-weight:600; }
// td.failed { color:#ef4444; font-weight:600; }
// td.broken { color:#f59e0b; font-weight:600; }
// td.skipped { color:#6b7280; font-weight:600; }

// footer { text-align:center; margin-top:40px; padding:15px 0; font-size:12px; color:#7f8c8d; }

// </style>
// </head>
// <body>

// <header>
//   <h1>Executive Test Dashboard</h1>
//   <span>Report generated: ${new Date().toLocaleString()}</span>
// </header>

// <div class="container">
//   <div class="kpi-grid">
//     <div class="kpi-card"><div class="kpi-label">Total Tests</div><div class="kpi-value">${total}</div></div>
//     <div class="kpi-card passed"><div class="kpi-label">Passed</div><div class="kpi-value">${summary.passed}</div></div>
//     <div class="kpi-card failed"><div class="kpi-label">Failed</div><div class="kpi-value">${summary.failed}</div></div>
//     <div class="kpi-card broken"><div class="kpi-label">Broken</div><div class="kpi-value">${summary.broken}</div></div>
//     <div class="kpi-card skipped"><div class="kpi-label">Skipped</div><div class="kpi-value">${summary.skipped}</div></div>
//   </div>

//   <div class="charts">
//     <canvas id="pieChart"></canvas>
//     <canvas id="lineChart"></canvas>
//   </div>

//   <table>
//     <tr><th>Scenario</th><th>Status</th><th>Feature</th></tr>
//     ${tests.map(t => {
//       const feat = t.labels?.find(l => l.name === "feature")?.value ?? "";
//       return `<tr><td>${t.name}</td><td class="${t.status}">${t.status.toUpperCase()}</td><td>${feat}</td></tr>`;
//     }).join('')}
//   </table>

// </div>

// <footer>Report generated: ${new Date().toLocaleString()}</footer>

// <script>
// const ctxPie = document.getElementById("pieChart").getContext("2d");
// new Chart(ctxPie, {
//   type:"pie",
//   data:{
//     labels:["Passed","Failed","Broken","Skipped"],
//     datasets:[{ 
//       data:[${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],
//       backgroundColor:["#07c284","#ef4444","#f89f04","#565758"]
//     }]
//   },
//   options:{ plugins:{ legend:{ position:"bottom", labels:{ font:{size:16} } } } }
// });

// const ctxLine = document.getElementById("lineChart").getContext("2d");
// new Chart(ctxLine, {
//   type: "line",
//   data: {
//     labels: [${timelineLabels.map(d => `"${d}"`).join(',')}],
//     datasets: [
//       { label:"Passed", data:[${timelineData.passed.join(',')}], borderColor:"#02c584", backgroundColor:"rgba(2,197,132,0.2)", fill:true, tension:0.3, pointRadius:4, pointHoverRadius:6 },
//       { label:"Failed", data:[${timelineData.failed.join(',')}], borderColor:"#ef4444", backgroundColor:"rgba(239,68,68,0.2)", fill:true, tension:0.3, pointRadius:4, pointHoverRadius:6 },
//       { label:"Broken", data:[${timelineData.broken.join(',')}], borderColor:"#f59e0b", backgroundColor:"rgba(245,158,11,0.2)", fill:true, tension:0.3, pointRadius:4, pointHoverRadius:6 },
//       { label:"Skipped", data:[${timelineData.skipped.join(',')}], borderColor:"#606369", backgroundColor:"rgba(96,99,105,0.2)", fill:true, tension:0.3, pointRadius:4, pointHoverRadius:6 }
//     ]
//   },
//   options: {
//     plugins: {
//       legend: { position:"bottom", labels:{ font:{ size:14 } } },
//       tooltip: {
//         enabled:true,
//         backgroundColor:"#1f2937",
//         titleColor:"#f9fafb",
//         bodyColor:"#f9fafb",
//         titleFont:{ size:14, weight:"700" },
//         bodyFont:{ size:13 },
//         padding:10,
//         cornerRadius:8,
//         displayColors:true,
//         mode:"index",
//         intersect:false
//       }
//     },
//     interaction: { mode:"nearest", axis:"x", intersect:false },
//     scales: { y:{ beginAtZero:true } }
//   }
// });
// </script>

// </body>
// </html>
// `;

//       browser = await chromium.launch({ headless:true });
//       const page = await browser.newPage();
//       await page.setContent(html, { waitUntil:"networkidle" });

//       const pdfPath = path.resolve(`pdf-report/Executive-Dashboard-${Date.now()}.pdf`);
//       await page.pdf({ path: pdfPath, format:"A4", printBackground:true });
//       console.log("✅ PDF gerado em:", pdfPath);

//     } catch(err) {
//       console.error("❌ Erro ao gerar o relatório:", err);
//     } finally {
//       await browser?.close();
//     }
//   }
// }



// import { chromium, Browser } from "playwright";
// import fs from "fs";
// import path from "path";

// interface AllureTest {
//   name: string;
//   fullName: string;
//   status: "passed" | "failed" | "broken" | "skipped";
//   labels?: Array<{ name: string; value: string }>;
//   start?: number; 
// }

// export class PdfGenerator {
//   static async generate(): Promise<void> {
//     let browser: Browser | undefined;

//     try {
//       const resultsPath = path.resolve("allure-results");
//       if (!fs.existsSync(resultsPath)) throw new Error("Pasta allure-results não encontrada!");

//       const files = fs.readdirSync(resultsPath).filter(f => f.endsWith(".json"));
//       const tests: AllureTest[] = [];

//       for (const file of files) {
//         const data = JSON.parse(fs.readFileSync(path.join(resultsPath, file), "utf-8"));
//         if (data.name && data.status) {
//           tests.push({
//             name: data.name,
//             fullName: data.fullName || data.name,
//             status: data.status,
//             labels: data.labels || [],
//             start: data.start || Date.now()
//           });
//         }
//       }

//       const summary = { passed: 0, failed: 0, broken: 0, skipped: 0 };
//       tests.forEach(t => { if (summary[t.status] !== undefined) summary[t.status]++; });
//       const total = tests.length;

//       const timelineMap: Record<string, { passed:number, failed:number, broken:number, skipped:number }> = {};
//       tests.forEach(t => {
//         const date = new Date(t.start!).toISOString().split("T")[0];
//         if (!timelineMap[date]) timelineMap[date] = { passed:0, failed:0, broken:0, skipped:0 };
//         timelineMap[date][t.status]++;
//       });
//       const timelineLabels = Object.keys(timelineMap).sort();
//       const timelineData = {
//         passed: timelineLabels.map(d => timelineMap[d].passed),
//         failed: timelineLabels.map(d => timelineMap[d].failed),
//         broken: timelineLabels.map(d => timelineMap[d].broken),
//         skipped: timelineLabels.map(d => timelineMap[d].skipped),
//       };

//       const html = `
// <!DOCTYPE html>
// <html>
// <head>
// <meta charset="UTF-8">
// <title>Executive Test Dashboard</title>
// <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
// <style>
// @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');

// body { font-family:'Poppins', sans-serif; margin:0; background:#e9edf3; }
// header { background:#1f2937; color:white; padding:30px; text-align:center; }
// header h1 { margin:0; font-size:32px; font-weight:700; }
// header span { font-weight:400; font-size:14px; color:#d1d5db; }

// .container { padding:30px; }
// .kpi-grid { display:flex; gap:20px; flex-wrap:wrap; margin-top:25px; }
// .kpi-card { flex:1; min-width:160px; padding:22px; text-align:center; border-radius:16px; cursor:default;
//   background: linear-gradient(135deg, #667eea, #764ba2);
//   color:white; font-weight:600;
//   box-shadow: 0 12px 28px rgba(0,0,0,0.18); transition: all 0.4s ease; }
// .kpi-card:hover { transform: translateY(-5px); box-shadow:0 16px 36px rgba(0,0,0,0.22); }
// .kpi-label { font-size:13px; text-transform:uppercase; letter-spacing:.6px; opacity:0.85; }
// .kpi-value { font-size:32px; font-weight:700; margin-top:8px; }

// .charts { display:flex; gap:25px; margin-top:35px; flex-wrap:wrap; }
// .charts canvas { border-radius:16px; padding:20px; box-shadow:0 12px 28px rgba(0,0,0,0.18); }
// #lineChart { flex:2; height:440px !important; }
// #pieChart { flex:1.5; height:440px !important; }

// table { width:100%; margin-top:35px; border-collapse:collapse; background:white; border-radius:16px;
//         box-shadow:0 12px 28px rgba(0,0,0,0.14); overflow:hidden; }
// th, td { padding:14px; font-size:15px; border-bottom:1px solid #e0e0e0; }
// th { background:#f3f4f6; text-align:left; }
// td.passed { color:#00c853; font-weight:600; }
// td.failed { color:#ff3d00; font-weight:600; }
// td.broken { color:#ff9100; font-weight:600; }
// td.skipped { color:#616161; font-weight:600; }

// footer { text-align:center; margin-top:45px; padding:15px 0; font-size:12px; color:#7f8c8d; }

// </style>
// </head>
// <body>

// <header>
//   <h1>Executive Test Dashboard</h1>
//   <span>Report generated: ${new Date().toLocaleString()}</span>
// </header>

// <div class="container">
//   <div class="kpi-grid">
//     <div class="kpi-card" style="background: linear-gradient(135deg,#4ade80,#22d3ee);"><div class="kpi-label">Total Tests</div><div class="kpi-value">${total}</div></div>
//     <div class="kpi-card" style="background: linear-gradient(135deg,#00c853,#00e5ff);"><div class="kpi-label">Passed</div><div class="kpi-value">${summary.passed}</div></div>
//     <div class="kpi-card" style="background: linear-gradient(135deg,#ff3d00,#ff6e40);"><div class="kpi-label">Failed</div><div class="kpi-value">${summary.failed}</div></div>
//     <div class="kpi-card" style="background: linear-gradient(135deg,#ff9100,#ffc400);"><div class="kpi-label">Broken</div><div class="kpi-value">${summary.broken}</div></div>
//     <div class="kpi-card" style="background: linear-gradient(135deg,#616161,#9e9e9e);"><div class="kpi-label">Skipped</div><div class="kpi-value">${summary.skipped}</div></div>
//   </div>

//   <div class="charts">
//     <canvas id="pieChart"></canvas>
//     <canvas id="lineChart"></canvas>
//   </div>

//   <table>
//     <tr><th>Scenario</th><th>Status</th><th>Feature</th></tr>
//     ${tests.map(t => {
//       const feat = t.labels?.find(l => l.name === "feature")?.value ?? "";
//       return `<tr><td>${t.name}</td><td class="${t.status}">${t.status.toUpperCase()}</td><td>${feat}</td></tr>`;
//     }).join('')}
//   </table>

// </div>

// <footer>Report generated: ${new Date().toLocaleString()}</footer>

// <script>
// const ctxPie = document.getElementById("pieChart").getContext("2d");
// new Chart(ctxPie, {
//   type:"pie",
//   data:{
//     labels:["Passed","Failed","Broken","Skipped"],
//     datasets:[{ 
//       data:[${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],
//       backgroundColor:[
//         "rgba(0,200,83,0.85)",
//         "rgba(255,61,0,0.85)",
//         "rgba(255,145,0,0.85)",
//         "rgba(97,97,97,0.85)"
//       ],
//       borderColor:["#00c853","#ff3d00","#ff9100","#616161"],
//       borderWidth:2
//     }]
//   },
//   options:{
//     plugins:{
//       legend:{ position:"bottom", labels:{ font:{size:16} } },
//       tooltip:{
//         enabled:true,
//         backgroundColor:"#1b2330",
//         titleColor:"#f9fafb",
//         bodyColor:"#f9fafb",
//         titleFont:{ size:14, weight:"700" },
//         bodyFont:{ size:13 },
//         padding:12,
//         cornerRadius:8,
//         displayColors:true,
//         mode:"index",
//         intersect:false
//       }
//     }
//   }
// });

// const ctxLine = document.getElementById("lineChart").getContext("2d");
// new Chart(ctxLine, {
//   type: "line",
//   data: {
//     labels: [${timelineLabels.map(d => `"${d}"`).join(',')}],
//     datasets: [
//       { label:"Passed", data:[${timelineData.passed.join(',')}], borderColor:"#00c853", backgroundColor:"rgba(0,200,83,0.25)", fill:true, tension:0.3, pointRadius:5, pointHoverRadius:7 },
//       { label:"Failed", data:[${timelineData.failed.join(',')}], borderColor:"#ff3d00", backgroundColor:"rgba(255,61,0,0.25)", fill:true, tension:0.3, pointRadius:5, pointHoverRadius:7 },
//       { label:"Broken", data:[${timelineData.broken.join(',')}], borderColor:"#ff9100", backgroundColor:"rgba(255,145,0,0.25)", fill:true, tension:0.3, pointRadius:5, pointHoverRadius:7 },
//       { label:"Skipped", data:[${timelineData.skipped.join(',')}], borderColor:"#616161", backgroundColor:"rgba(97,97,97,0.25)", fill:true, tension:0.3, pointRadius:5, pointHoverRadius:7 }
//     ]
//   },
//   options: {
//     plugins: {
//       legend: { position:"bottom", labels:{ font:{ size:14 } } },
//       tooltip: {
//         enabled:true,
//         backgroundColor:"#1b2330",
//         titleColor:"#f9fafb",
//         bodyColor:"#f9fafb",
//         titleFont:{ size:14, weight:"700" },
//         bodyFont:{ size:13 },
//         padding:12,
//         cornerRadius:8,
//         displayColors:true,
//         mode:"index",
//         intersect:false
//       }
//     },
//     interaction: { mode:"nearest", axis:"x", intersect:false },
//     scales: { y:{ beginAtZero:true } }
//   }
// });
// </script>

// </body>
// </html>
// `;

//       browser = await chromium.launch({ headless:true });
//       const page = await browser.newPage();
//       await page.setContent(html, { waitUntil:"networkidle" });

//       const pdfPath = path.resolve(`pdf-report/PowerBI-Like-Dashboard-${Date.now()}.pdf`);
//       await page.pdf({ path: pdfPath, format:"A4", printBackground:true });
//       console.log("✅ PDF gerado em:", pdfPath);

//     } catch(err) {
//       console.error("❌ Erro ao gerar o relatório:", err);
//     } finally {
//       await browser?.close();
//     }
//   }
// }


// import { chromium, Browser } from "playwright";
// import fs from "fs";
// import path from "path";

// interface AllureTest {
//   name: string;
//   fullName: string;
//   status: "passed" | "failed" | "broken" | "skipped";
//   labels?: Array<{ name: string; value: string }>;
//   start?: number; 
// }

// export class PdfGenerator {
//   static async generate(): Promise<void> {
//     let browser: Browser | undefined;

//     try {
//       const resultsPath = path.resolve("allure-results");
//       if (!fs.existsSync(resultsPath)) throw new Error("Pasta allure-results não encontrada!");

//       const files = fs.readdirSync(resultsPath).filter(f => f.endsWith(".json"));
//       const tests: AllureTest[] = [];

//       for (const file of files) {
//         const data = JSON.parse(fs.readFileSync(path.join(resultsPath, file), "utf-8"));
//         if (data.name && data.status) {
//           tests.push({
//             name: data.name,
//             fullName: data.fullName || data.name,
//             status: data.status,
//             labels: data.labels || [],
//             start: data.start || Date.now()
//           });
//         }
//       }

//       const summary = { passed: 0, failed: 0, broken: 0, skipped: 0 };
//       tests.forEach(t => { if (summary[t.status] !== undefined) summary[t.status]++; });
//       const total = tests.length;

//       // Timeline para gráfico de linhas
//       const timelineMap: Record<string, { passed:number, failed:number, broken:number, skipped:number }> = {};
//       tests.forEach(t => {
//         const date = new Date(t.start!).toISOString().split("T")[0];
//         if (!timelineMap[date]) timelineMap[date] = { passed:0, failed:0, broken:0, skipped:0 };
//         timelineMap[date][t.status]++;
//       });
//       const timelineLabels = Object.keys(timelineMap).sort();
//       const timelineData = {
//         passed: timelineLabels.map(d => timelineMap[d].passed),
//         failed: timelineLabels.map(d => timelineMap[d].failed),
//         broken: timelineLabels.map(d => timelineMap[d].broken),
//         skipped: timelineLabels.map(d => timelineMap[d].skipped),
//       };

//       // HTML completo do dashboard
//       const html = `
// <!DOCTYPE html>
// <html>
// <head>
// <meta charset="UTF-8">
// <title>Modern Executive Dashboard</title>
// <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
// <style>
// @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
// body { margin:0; font-family:'Poppins', sans-serif; background:#f4f6f8; color:#1f2937; }
// header { background:#0f172a; color:white; padding:20px 0; text-align:center; }
// header h1 { margin:0; font-size:26px; font-weight:600; }
// header span { font-size:12px; color:#cbd5e1; }

// .container { padding:20px; }

// /* KPI cards */
// .kpi-grid { display:flex; gap:12px; flex-wrap:wrap; margin-bottom:20px; }
// .kpi-card {
//   flex:1; min-width:100px; background:#ffffff;
//   border-radius:10px; padding:14px 18px; text-align:center;
//   box-shadow:0 4px 12px rgba(0,0,0,0.08); transition:.3s;
// }
// .kpi-card:hover { transform:translateY(-2px); box-shadow:0 6px 18px rgba(0,0,0,0.12); }
// .kpi-label { font-size:11px; text-transform:uppercase; color:#64748b; letter-spacing:.5px; }
// .kpi-value { font-size:20px; font-weight:600; margin-top:6px; }
// .passed { color:#22c55e; }
// .failed { color:#ef4444; }
// .broken { color:#f59e0b; }
// .skipped { color:#64748b; }

// /* Charts */
// .charts { display:flex; gap:16px; flex-wrap:wrap; justify-content:space-between; }
// .charts canvas { border-radius:12px; background:#ffffff; padding:12px; box-shadow:0 4px 12px rgba(0,0,0,0.08); }
// #lineChart { flex:2; height:320px !important; }
// #pieChart { flex:1.2; height:320px !important; }

// /* Table */
// table { width:100%; margin-top:20px; border-collapse:collapse; background:#ffffff; border-radius:10px; overflow:hidden; table-layout:auto; word-break:break-word; box-shadow:0 4px 12px rgba(0,0,0,0.08); }
// th, td { padding:10px; font-size:12px; border-bottom:1px solid #e5e7eb; }
// th { background:#f1f5f9; color:#1e293b; text-align:left; }
// td.passed { color:#22c55e; font-weight:500; }
// td.failed { color:#ef4444; font-weight:500; }
// td.broken { color:#f59e0b; font-weight:500; }
// td.skipped { color:#64748b; font-weight:500; }
// td { max-width:300px; }

// /* Footer */
// footer { text-align:center; margin-top:20px; padding:10px 0; font-size:10px; color:#64748b; }
// </style>
// </head>
// <body>

// <header>
//   <h1>TEST AUTOMATION DASHBOARD</h1>
//   <span>Report generated: ${new Date().toLocaleString()}</span>
// </header>

// <div class="container">

//   <div class="kpi-grid">
//     <div class="kpi-card"><div class="kpi-label">Total Tests</div><div class="kpi-value">${total}</div></div>
//     <div class="kpi-card passed"><div class="kpi-label">Passed</div><div class="kpi-value">${summary.passed}</div></div>
//     <div class="kpi-card failed"><div class="kpi-label">Failed</div><div class="kpi-value">${summary.failed}</div></div>
//     <div class="kpi-card broken"><div class="kpi-label">Broken</div><div class="kpi-value">${summary.broken}</div></div>
//     <div class="kpi-card skipped"><div class="kpi-label">Skipped</div><div class="kpi-value">${summary.skipped}</div></div>
//   </div>

//   <div class="charts">
//     <canvas id="pieChart"></canvas>
//     <canvas id="lineChart"></canvas>
//   </div>

//   <table>
//     <tr><th>Scenario</th><th>Status</th><th>Feature</th></tr>
//     ${tests.map(t => {
//       const feat = t.labels?.find(l => l.name === "feature")?.value ?? "";
//       return `<tr><td>${t.fullName}</td><td class="${t.status}">${t.status.toUpperCase()}</td><td>${feat}</td></tr>`;
//     }).join('')}
//   </table>

// </div>

// <footer>Report generated: ${new Date().toLocaleString()}</footer>

// <script>
// // Pie Chart
// new Chart(document.getElementById("pieChart"), {
//   type:"pie",
//   data:{
//     labels:["Passed","Failed","Broken","Skipped"],
//     datasets:[{
//       data:[${summary.passed},${summary.failed},${summary.broken},${summary.skipped}],
//       backgroundColor:["#a7f3d0","#f87171","#fbbf24","#94a3b8"],
//       borderColor:["#ffffff","#ffffff","#ffffff","#ffffff"],
//       borderWidth:1
//     }]
//   },
//   options:{
//     plugins:{
//       legend:{ position:"bottom", labels:{ font:{size:12, weight:"500"} } },
//       tooltip:{
//         enabled:true,
//         backgroundColor:"#1e293b",
//         titleColor:"#f1f5f9",
//         bodyColor:"#f1f5f9",
//         titleFont:{ size:12, weight:"500" },
//         bodyFont:{ size:11 },
//         padding:10,
//         cornerRadius:6,
//         displayColors:true,
//         mode:"index",
//         intersect:false
//       }
//     }
//   }
// });

// // Line Chart
// new Chart(document.getElementById("lineChart"), {
//   type:"line",
//   data:{
//     labels:[${timelineLabels.map(d => `"${d}"`).join(",")}],
//     datasets:[
//       { label:"Passed", data:[${timelineData.passed.join(",")}], borderColor:"#22c55e", backgroundColor:"rgba(167,243,208,0.3)", fill:true, tension:0.3, pointRadius:3 },
//       { label:"Failed", data:[${timelineData.failed.join(",")}], borderColor:"#f87171", backgroundColor:"rgba(248,113,113,0.3)", fill:true, tension:0.3, pointRadius:3 },
//       { label:"Broken", data:[${timelineData.broken.join(",")}], borderColor:"#fbbf24", backgroundColor:"rgba(251,191,36,0.3)", fill:true, tension:0.3, pointRadius:3 },
//       { label:"Skipped", data:[${timelineData.skipped.join(",")}], borderColor:"#94a3b8", backgroundColor:"rgba(148,163,184,0.3)", fill:true, tension:0.3, pointRadius:3 }
//     ]
//   },
//   options:{
//     plugins:{
//       legend:{ position:"bottom", labels:{ font:{size:12, weight:"400"} } },
//       tooltip:{
//         enabled:true,
//         backgroundColor:"#1e293b",
//         titleColor:"#f1f5f9",
//         bodyColor:"#f1f5f9",
//         titleFont:{ size:12, weight:"500" },
//         bodyFont:{ size:11 },
//         padding:10,
//         cornerRadius:6,
//         displayColors:true,
//         mode:"index",
//         intersect:false
//       }
//     },
//     interaction:{ mode:"nearest", axis:"x", intersect:false },
//     scales:{ y:{ beginAtZero:true } }
//   }
// });
// </script>

// </body>
// </html>
// `;

//       // Cria PDF
//       browser = await chromium.launch({ headless:true });
//       const page = await browser.newPage();
//       await page.setContent(html, { waitUntil:"networkidle" });

//       const pdfPath = path.resolve(`pdf-report/Modern-Dashboard-${Date.now()}.pdf`);
//       await page.pdf({ path: pdfPath, format:"A4", printBackground:true });
//       console.log("✅ PDF gerado em:", pdfPath);

//     } catch(err) {
//       console.error("❌ Erro ao gerar o relatório:", err);
//     } finally {
//       await browser?.close();
//     }
//   }
// }


