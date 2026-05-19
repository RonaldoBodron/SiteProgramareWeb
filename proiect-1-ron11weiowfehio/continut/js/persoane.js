function incarcaPersoane() {
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4 && this.status == 200) {
            var xml = this.responseXML;
            var persoane = xml.getElementsByTagName("persoana");

            var tabel = "<table>";
            tabel += "<tr><th>Nume</th><th>Prenume</th><th>Varsta</th><th>Localitate</th><th>Judet</th><th>Liceu</th><th>Facultate</th><th>Universitate</th></tr>";

            for (var i = 0; i < persoane.length; i++) {
                var nume = persoane[i].getElementsByTagName("nume")[0].childNodes[0].nodeValue;
                var prenume = persoane[i].getElementsByTagName("prenume")[0].childNodes[0].nodeValue;
                var varsta = persoane[i].getElementsByTagName("varsta")[0].childNodes[0].nodeValue;
                var localitate = persoane[i].getElementsByTagName("adresa")[0].getElementsByTagName("localitate")[0].childNodes[0].nodeValue;
                var judet = persoane[i].getElementsByTagName("adresa")[0].getElementsByTagName("judet")[0].childNodes[0].nodeValue;
                var liceu = persoane[i].getElementsByTagName("liceu")[0].getElementsByTagName("nume")[0].childNodes[0].nodeValue;
                var facultate = persoane[i].getElementsByTagName("facultate")[0].getElementsByTagName("nume")[0].childNodes[0].nodeValue;
                var universitate = persoane[i].getElementsByTagName("universitate")[0].getElementsByTagName("nume")[0].childNodes[0].nodeValue;

                tabel += "<tr>";
                tabel += "<td>" + nume + "</td>";
                tabel += "<td>" + prenume + "</td>";
                tabel += "<td>" + varsta + "</td>";
                tabel += "<td>" + localitate + "</td>";
                tabel += "<td>" + judet + "</td>";
                tabel += "<td>" + liceu + "</td>";
                tabel += "<td>" + facultate + "</td>";
                tabel += "<td>" + universitate + "</td>";
                tabel += "</tr>";
            }

            tabel += "</table>";
            document.getElementById("continut").innerHTML = "<section>" + tabel + "</section>";
        }
    };
    xhttp.open("GET", "resurse/persoane.xml", true);
    xhttp.send();
}