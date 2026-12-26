javascript:(function() {
    const STOCKFISH_URL = 'https://cdn.jsdelivr.net/npm/stockfish@16.0.0/src/stockfish.js';
    
    async function init() {
        if (document.getElementById('skynet-chess-ui')) {
            alert('O assistente já está ativo!');
            return;
        }

        const script = document.createElement('script');
        script.src = STOCKFISH_URL;
        script.onload = () => {
            const engine = new Worker(URL.createObjectURL(new Blob([`importScripts('${STOCKFISH_URL}');`], {type: 'text/javascript'})));
            
            const ui = document.createElement('div');
            ui.id = 'skynet-chess-ui';
            ui.innerHTML = `
                <div style="position: fixed; top: 20px; right: 20px; z-index: 9999; background: #262421; color: white; padding: 15px; border-radius: 8px; border: 2px solid #81b64c; font-family: sans-serif; box-shadow: 0 4px 15px rgba(0,0,0,0.5); min-width: 200px;">
                    <div style="font-weight: bold; margin-bottom: 10px; border-bottom: 1px solid #444; padding-bottom: 5px; display: flex; justify-content: space-between;">
                        <span>SKYNET Engine</span>
                        <span style="color: #81b64c;">Elo 4000+</span>
                    </div>
                    <div id="skynet-move" style="font-size: 24px; text-align: center; margin: 10px 0; color: #fff;">Aguardando...</div>
                    <div id="skynet-eval" style="font-size: 14px; text-align: center; color: #aaa;">Eval: 0.0</div>
                    <button id="skynet-close" style="width: 100%; margin-top: 10px; background: #444; color: white; border: none; padding: 5px; cursor: pointer; border-radius: 4px;">Fechar</button>
                </div>
            `;
            document.body.appendChild(ui);

            document.getElementById('skynet-close').onclick = () => ui.remove();

            const updateAnalysis = () => {
                const fen = getFenFromBoard();
                if (fen) {
                    engine.postMessage('position fen ' + fen);
                    engine.postMessage('go depth 20');
                }
            };

            engine.onmessage = (e) => {
                const line = e.data;
                if (line.includes('bestmove')) {
                    const move = line.split(' ')[1];
                    document.getElementById('skynet-move').innerText = 'Melhor Jogada: ' + move;
                }
                if (line.includes('score cp')) {
                    const score = line.split('score cp ')[1].split(' ')[0];
                    const evalVal = (parseInt(score) / 100).toFixed(2);
                    document.getElementById('skynet-eval').innerText = 'Eval: ' + evalVal;
                }
            };

            setInterval(updateAnalysis, 1000);
        };
        document.head.appendChild(script);
    }

    function getFenFromBoard() {
        const pieces = [];
        const board = document.querySelector('.board');
        if (!board) return null;

        const squares = board.querySelectorAll('.square');
        let fen = '';
        let rankEmpty = 0;

        for (let i = 0; i < 64; i++) {
            const square = squares[i];
            const piece = square.querySelector('.piece');
            
            if (piece) {
                if (rankEmpty > 0) {
                    fen += rankEmpty;
                    rankEmpty = 0;
                }
                const pieceClass = piece.className;
                let char = '';
                if (pieceClass.includes('wp')) char = 'P';
                else if (pieceClass.includes('wn')) char = 'N';
                else if (pieceClass.includes('wb')) char = 'B';
                else if (pieceClass.includes('wr')) char = 'R';
                else if (pieceClass.includes('wq')) char = 'Q';
                else if (pieceClass.includes('wk')) char = 'K';
                else if (pieceClass.includes('bp')) char = 'p';
                else if (pieceClass.includes('bn')) char = 'n';
                else if (pieceClass.includes('bb')) char = 'b';
                else if (pieceClass.includes('br')) char = 'r';
                else if (pieceClass.includes('bq')) char = 'q';
                else if (pieceClass.includes('bk')) char = 'k';
                
                fen += char;
            } else {
                rankEmpty++;
            }

            if ((i + 1) % 8 === 0) {
                fen += (rankEmpty > 0 ? rankEmpty : '') + '/';
                rankEmpty = 0;
            }
        }
        return fen.slice(0, -1) + ' w - - 0 1';
    }

    init();
})();
