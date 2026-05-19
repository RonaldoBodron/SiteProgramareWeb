onmessage = function(e) {
    console.log("Worker a primit produsul: " + JSON.stringify(e.data));
    postMessage(e.data);
}