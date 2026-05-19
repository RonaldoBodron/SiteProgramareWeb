function afiseazaDataOra() {
    let acum = new Date();
    document.getElementById("data").innerHTML =
        "Data și ora curentă: " + acum.toLocaleString();
}

function afiseazaToateInformatiile() {
    document.getElementById("url").innerHTML =
        "URL: " + window.location.href;
    document.getElementById("browser").innerHTML =
        "Browser: " + navigator.userAgent;
    document.getElementById("os").innerHTML =
        "Platformă: " + navigator.platform;

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                document.getElementById("locatie").innerHTML =
                    "Locație: Latitudine " + position.coords.latitude +
                    ", Longitudine " + position.coords.longitude;
            },
            error => {
                document.getElementById("locatie").innerHTML =
                    "Locație: nu s-a putut determina (" + error.message + ")";
            }
        );
    } else {
        document.getElementById("locatie").innerHTML =
            "Locație: Geolocation nu este suportat de acest browser.";
    }
}

let puncte = [];

function initPagina() {
    afiseazaToateInformatiile();
    setInterval(afiseazaDataOra, 1000);
    initCanvas();
}

function initCanvas() {
    let canvas = document.getElementById("canvas");
    canvas.addEventListener("click", clickCanvas);
}

function clickCanvas(event) {
    let canvas = document.getElementById("canvas");
    let rect = canvas.getBoundingClientRect();
    let x = event.clientX - rect.left;
    let y = event.clientY - rect.top;
    puncte.push({x: x, y: y});
    if (puncte.length === 2) {
        let ctx = canvas.getContext("2d");
        let contur = document.getElementById("culoareContur").value;
        let fill = document.getElementById("culoareFill").value;
        ctx.strokeStyle = contur;
        ctx.fillStyle = fill;
        let p1 = puncte[0];
        let p2 = puncte[1];
        let latime = p2.x - p1.x;
        let inaltime = p2.y - p1.y;
        ctx.fillRect(p1.x, p1.y, latime, inaltime);
        ctx.strokeRect(p1.x, p1.y, latime, inaltime);
        puncte = [];
    }
}

function adaugaLinie() {
    let tabel = document.getElementById("tabel");
    let poz = parseInt(document.getElementById("pozitie").value);
    let culoare = document.getElementById("culoareTabel").value;
    let text = document.getElementById("textCelula").value;
    if (isNaN(poz) || poz < 0 || poz > tabel.rows.length) return;
    let rand = tabel.insertRow(poz);
    for (let i = 0; i < tabel.rows[0].cells.length; i++) {
        let celula = rand.insertCell(i);
        celula.innerHTML = text || "Nou";
        celula.style.backgroundColor = culoare;
    }
}

function adaugaColoana() {
    let tabel = document.getElementById("tabel");
    let poz = parseInt(document.getElementById("pozitie").value);
    let culoare = document.getElementById("culoareTabel").value;
    let text = document.getElementById("textCelula").value;
    if (isNaN(poz) || poz < 0 || poz > tabel.rows[0].cells.length) return;
    for (let i = 0; i < tabel.rows.length; i++) {
        let celula = tabel.rows[i].insertCell(poz);
        celula.innerHTML = text || "Nou";
        celula.style.backgroundColor = culoare;
    }
}