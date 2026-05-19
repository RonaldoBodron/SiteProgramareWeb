class Produs {
    constructor(id, nume, cantitate) {
        this.id = id;
        this.nume = nume;
        this.cantitate = cantitate;
    }
}

class StorageBaza {
    salveaza(produs) {
        throw new Error("Metoda salveaza() trebuie implementata!");
    }
}

class LocalStorageManager extends StorageBaza {
    salveaza(produs) {
        return new Promise((resolve, reject) => {
            try {
                localStorage.setItem('produs_' + produs.id, JSON.stringify(produs));
                resolve(produs);
            } catch (e) {
                reject(e);
            }
        });
    }
}

class IndexedDBManager extends StorageBaza {
    constructor() {
        super();
        this.db = null;
        this.initDB();
    }

    initDB() {
        return new Promise((resolve, reject) => {
            var cerere = indexedDB.open("cumparaturi", 1);

            cerere.onupgradeneeded = function(e) {
                var db = e.target.result;
                if (!db.objectStoreNames.contains("produse")) {
                    db.createObjectStore("produse", { keyPath: "id" });
                }
            };

            cerere.onsuccess = (e) => {
                this.db = e.target.result;
                resolve();
            };

            cerere.onerror = (e) => {
                reject(e);
            };
        });
    }

    salveaza(produs) {
        return new Promise((resolve, reject) => {
            var tranzactie = this.db.transaction("produse", "readwrite");
            var store = tranzactie.objectStore("produse");
            var cerere = store.add(produs);
            cerere.onsuccess = () => resolve(produs);
            cerere.onerror = (e) => reject(e);
        });
    }
}

var worker = new Worker('js/worker.js');
var localStorageManager = new LocalStorageManager();
var indexedDBManager = new IndexedDBManager();

worker.onmessage = function(e) {
    console.log("Script principal a primit raspuns de la worker.");
    adaugaLinieTabel(e.data);
    document.getElementById("numeProdus").value = '';
    document.getElementById("cantitate").value = '';
};

function getStorageManager() {
    var modalitate = document.getElementById("modalitate").value;
    if (modalitate === "localStorage") {
        return localStorageManager;
    } else {
        return indexedDBManager;
    }
}

function getUrmatoriId() {
    var max = 0;
    for (var i = 0; i < localStorage.length; i++) {
        var cheie = localStorage.key(i);
        if (cheie.startsWith('produs_')) {
            var p = JSON.parse(localStorage.getItem(cheie));
            if (p.id > max) max = p.id;
        }
    }
    return max + 1;
}

function adaugaLinieTabel(produs) {
    var tabel = document.getElementById("tabelCumparaturi");
    var rand = tabel.insertRow(-1);
    rand.insertCell(0).innerHTML = produs.id;
    rand.insertCell(1).innerHTML = produs.nume;
    rand.insertCell(2).innerHTML = produs.cantitate;
}

function adaugaProdus() {
    var nume = document.getElementById("numeProdus").value;
    var cantitate = document.getElementById("cantitate").value;
    if (nume == '' || cantitate == '') return;

    var modalitate = document.getElementById("modalitate").value;
    var id;
    if (modalitate === "localStorage") {
        id = getUrmatoriId();
    } else {
        id = Date.now();
    }

    var produs = new Produs(id, nume, cantitate);

    getStorageManager().salveaza(produs)
        .then(p => worker.postMessage(p))
        .catch(e => console.log("Eroare: " + e));
}

function initCumparaturi() {
    var cerere = indexedDB.open("cumparaturi", 1);
    cerere.onsuccess = function(e) {
        var db = e.target.result;
        if (db.objectStoreNames.contains("produse")) {
            var tranzactie = db.transaction("produse", "readonly");
            var store = tranzactie.objectStore("produse");
            store.getAll().onsuccess = function(e) {
                e.target.result.forEach(p => adaugaLinieTabel(p));
            };
        }
    };

    for (var i = 0; i < localStorage.length; i++) {
        var cheie = localStorage.key(i);
        if (cheie.startsWith('produs_')) {
            var produs = JSON.parse(localStorage.getItem(cheie));
            adaugaLinieTabel(produs);
        }
    }
}