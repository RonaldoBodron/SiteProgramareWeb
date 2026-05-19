import socket
import os
import json
import gzip
import threading

serversocket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
serversocket.bind(('', 5678))
serversocket.listen(5)

def proceseazaClient(clientsocket):
    cerere = ''
    linieDeStart = ''
    while True:
        buf = clientsocket.recv(1024)
        if len(buf) < 1:
            break
        cerere = cerere + buf.decode()
        print('S-a citit mesajul: \n---------------------------\n' + cerere + '\n---------------------------')
        pozitie = cerere.find('\r\n')
        if (pozitie > -1 and linieDeStart == ''):
            linieDeStart = cerere[0:pozitie]
            print('S-a citit linia de start din cerere: ##### ' + linieDeStart + ' #####')
            break
    print('S-a terminat cititrea.')

    if linieDeStart == '':
        clientsocket.close()
        print('S-a terminat comunicarea cu clientul - nu s-a primit niciun mesaj.')
        return

    elementeLineDeStart = linieDeStart.split()
    metoda = elementeLineDeStart[0]
    numeResursaCeruta = elementeLineDeStart[1]

    if numeResursaCeruta == '/':
        numeResursaCeruta = '/index.html'

    if metoda == 'POST' and numeResursaCeruta == '/api/utilizatori':
        try:
            separator = cerere.find('\r\n\r\n')
            corp = cerere[separator + 4:]
            while '{' in cerere and not corp.strip().endswith('}'):
                buf = clientsocket.recv(1024)
                if not buf:
                    break
                corp += buf.decode()

            utilizatorNou = json.loads(corp)
            numeFisierJson = '../continut/resurse/utilizatori.json'

            with open(numeFisierJson, 'r') as f:
                utilizatori = json.load(f)

            utilizatori.append(utilizatorNou)

            with open(numeFisierJson, 'w') as f:
                json.dump(utilizatori, f)

            raspuns = 'Utilizator inregistrat cu succes!'
            raspunsComprimat = gzip.compress(raspuns.encode('utf-8'))
            clientsocket.sendall(b'HTTP/1.1 200 OK\r\n')
            clientsocket.sendall(('Content-Length: ' + str(len(raspunsComprimat)) + '\r\n').encode())
            clientsocket.sendall(b'Content-Type: text/plain; charset=utf-8\r\n')
            clientsocket.sendall(b'Content-Encoding: gzip\r\n')
            clientsocket.sendall(b'Server: My PW Server\r\n')
            clientsocket.sendall(b'\r\n')
            clientsocket.sendall(raspunsComprimat)
        except Exception as e:
            print('Eroare la inregistrare: ' + str(e))
        finally:
            clientsocket.close()
        print('S-a terminat comunicarea cu clientul.')
        return

    numeFisier = '../continut' + numeResursaCeruta
    fisier = None
    try:
        fisier = open(numeFisier, 'rb')
        numeExtensie = numeFisier[numeFisier.rfind('.')+1:]
        tipuriMedia = {
            'html': 'text/html; charset=utf-8',
            'css': 'text/css; charset=utf-8',
            'js': 'text/javascript; charset=utf-8',
            'png': 'image/png',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'gif': 'image/gif',
            'ico': 'image/x-icon',
            'xml': 'application/xml; charset=utf-8',
            'json': 'application/json; charset=utf-8'
        }
        tipMedia = tipuriMedia.get(numeExtensie, 'text/plain; charset=utf-8')
        continut = fisier.read()
        continutComprimat = gzip.compress(continut)
        clientsocket.sendall(b'HTTP/1.1 200 OK\r\n')
        clientsocket.sendall(('Content-Length: ' + str(len(continutComprimat)) + '\r\n').encode())
        clientsocket.sendall(('Content-Type: ' + tipMedia + '\r\n').encode())
        clientsocket.sendall(b'Content-Encoding: gzip\r\n')
        clientsocket.sendall(b'Server: My PW Server\r\n')
        clientsocket.sendall(b'\r\n')
        clientsocket.sendall(continutComprimat)
    except IOError:
        msg = 'Eroare! Resursa ceruta ' + numeResursaCeruta + ' nu a putut fi gasita!'
        print(msg)
        try:
            clientsocket.sendall(b'HTTP/1.1 404 Not Found\r\n')
            clientsocket.sendall(('Content-Length: ' + str(len(msg.encode('utf-8'))) + '\r\n').encode())
            clientsocket.sendall(b'Content-Type: text/plain; charset=utf-8\r\n')
            clientsocket.sendall(b'Server: My PW Server\r\n')
            clientsocket.sendall(b'\r\n')
            clientsocket.sendall(msg.encode())
        except:
            print('Clientul a inchis conexiunea.')
    finally:
        if fisier is not None:
            fisier.close()
        clientsocket.close()
    print('S-a terminat comunicarea cu clientul.')

while True:
    print('#########################################################################')
    print('Serverul asculta potentiali clienti.')
    (clientsocket, address) = serversocket.accept()
    print('S-a conectat un client.')
    t = threading.Thread(target=proceseazaClient, args=(clientsocket,))
    t.start()