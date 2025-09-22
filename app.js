import express from "express";
import mysql from "mysql2";
import cors from "cors";
import dayjs from "dayjs";

const app = express();
app.use(cors());
app.use(express.json());

// Conexão MySQL
const db = mysql.createConnection({
  host: "188.83.78.249",
  user: "vivgym",
  password: "Batatas19.",
  database: "viv"
});

// Listar aulas
app.get("/aulas", (req, res) => {
  db.query("SELECT id, dia_semana, nome_aula, DATE_FORMAT(hora_inicio, '%H:%i') AS hora_inicio, DATE_FORMAT(hora_fim, '%H:%i') AS hora_fim FROM aulas;", (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

// Adicionar aula
app.post("/aulas", (req, res) => {
  const { dia_semana, nome_aula, hora_inicio, hora_fim } = req.body;
  db.query(
    "INSERT INTO aulas (dia_semana, nome_aula, hora_inicio, hora_fim) VALUES (?, ?, ?, ?)",
    [dia_semana, nome_aula, hora_inicio, hora_fim],
    (err, results) => {
      if (err) return res.status(500).json(err);
      res.json({ id: results.insertId });
    }
  );
});

// Atualizar aula
app.put("/aulas/:id", (req, res) => {
  const { id } = req.params;
  const { nome_aula, hora_inicio, hora_fim } = req.body;
  db.query(
    "UPDATE aulas SET nome_aula=?, hora_inicio=?, hora_fim=? WHERE id=?",
    [nome_aula, hora_inicio, hora_fim, id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ success: true });
    }
  );
});

// Remover aula
app.delete("/aulas/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM aulas WHERE id=?", [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});




// Visitas

app.get("/visitas", (req, res) => {
  db.query("SELECT total FROM visitas WHERE id = 1", (err, results) => {
    if (err) return res.status(500).json(err);
    res.json({ total: results[0]?.total || 0 });
  });
});


app.put("/visitas", (req, res) => {
  db.query("UPDATE visitas SET total = total + 1 WHERE id = 1", (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});



app.put("/visitas/dia", (req, res) => {
  const hoje = dayjs().format("YYYY-MM-DD");

  db.query("SELECT * FROM visitas_dia WHERE data = ?", [hoje], (err, results) => {
    if (err) return res.status(500).json(err);

    if (results.length === 0) {
      // Inserir novo registro para hoje
      db.query("INSERT INTO visitas_dia (data, total) VALUES (?, 1)", [hoje], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true, total: 1 });
      });
    } else {
      // Incrementar total para hoje
      db.query("UPDATE visitas_dia SET total = total + 1 WHERE data = ?", [hoje], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true, total: results[0].total + 1 });
      });
    }
  });
});

app.get("/visitas/mes", (req, res) => {
  const hoje = dayjs();
  const primeiroDiaMes = hoje.startOf("month").format("YYYY-MM-DD");
  const ultimoDiaMes = hoje.endOf("month").format("YYYY-MM-DD");

  db.query(
    "SELECT data, total FROM visitas_dia WHERE data BETWEEN ? AND ? ORDER BY data ASC",
    [primeiroDiaMes, ultimoDiaMes],
    (err, results) => {
      if (err) return res.status(500).json(err);
      res.json(results);
    }
  );
});



app.listen(3000, () => console.log("API a correr em http://localhost:3000"));

