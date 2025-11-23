document.addEventListener('DOMContentLoaded', () => {
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const resultsContainer = document.getElementById('resultsContainer');
    const initialMessage = document.getElementById('initialMessage');
    const clearButton = document.getElementById('clearButton');
    const resultTemplate = document.getElementById('resultTemplate');

    let musicData = [];
    let artistsData = {}; // Usaremos um objeto para acesso rápido

    // Carrega ambos os arquivos JSON em paralelo
    Promise.all([
        fetch('data.json').then(res => res.json()),
        fetch('artistas.json').then(res => res.json())
    ])
        .then(([music, artists]) => {
            musicData = music;
            artistsData = artists;
        })
        .catch(error => {
            console.error('Erro ao carregar os dados das músicas:', error);
            resultsContainer.innerHTML = '<p>Ocorreu um erro ao carregar os dados. Tente novamente mais tarde.</p>';
        });

    searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const searchTerm = searchInput.value.trim().toLowerCase();

        if (!searchTerm) {
            return; // Não faz nada se a busca estiver vazia
        }

        // Verifica se o termo de busca contém pelo menos uma letra ou número.
        // Se for apenas pontuação (ex: ".", "?!"), não retorna resultados.
        if (!/[a-zA-Z0-9]/.test(searchTerm)) {
            displayResults([]); // Mostra a mensagem de "nenhum resultado"
            return;
        }

        const filteredResults = musicData.filter(music => {
            const nameMatch = music.nome.toLowerCase().includes(searchTerm);
            const artistMatch = music.artista.toLowerCase().includes(searchTerm);
            const curiosityMatch = music.curiosidade.toLowerCase().includes(searchTerm);
            
            // Verifica se a música possui tags e se alguma delas corresponde ao termo de busca
            const tagsMatch = music.tags && music.tags.some(tag => tag.toLowerCase().includes(searchTerm));

            return nameMatch || artistMatch || curiosityMatch || tagsMatch;
        });

        displayResults(filteredResults);
    });

    clearButton.addEventListener('click', () => {
        searchInput.value = ''; // Limpa o campo de texto
        resultsContainer.innerHTML = ''; // Limpa os resultados da busca
        if (initialMessage) {
            initialMessage.style.display = 'block'; // Mostra a mensagem inicial novamente
        }
        searchInput.focus(); // Coloca o foco de volta no campo de busca
    });

    function displayResults(results) {
        // Limpa os resultados anteriores e a mensagem inicial
        resultsContainer.innerHTML = '';

        if (results.length === 0) {
            resultsContainer.innerHTML = '<p>Nenhum resultado encontrado para sua busca.</p>';
            return;
        }

        // Esconde a mensagem inicial se houver resultados
        if (initialMessage) {
            initialMessage.style.display = 'none';
        }

        results.forEach(music => {
            // Clona o template para criar um novo item de resultado
            const resultItemFragment = resultTemplate.content.cloneNode(true);

            // Seleciona os elementos dentro do template clonado
            const title = resultItemFragment.querySelector('.result-title');
            const artistContainer = resultItemFragment.querySelector('.artist-name');
            const yearEl = resultItemFragment.querySelector('.release-year');
            const curiosity = resultItemFragment.querySelector('.result-curiosity');
            const image = resultItemFragment.querySelector('.result-image');
            const tagsContainer = resultItemFragment.querySelector('.tags-container');
            const youtubeLink = resultItemFragment.querySelector('.youtube-link');
            const artistInfoContainer = resultItemFragment.querySelector('.artist-info-container');
            const artistPopup = resultItemFragment.querySelector('.artist-popup');
            
            // Preenche os dados da música no template
            title.textContent = music.nome;
            
            const year = music.ano || music.data_criacao;
            yearEl.textContent = year;
            curiosity.textContent = music.curiosidade;
            youtubeLink.href = music.link;

            image.src = music.imagem;
            image.alt = `Capa da música ${music.nome}`;

            // Limpa o container de artistas antes de adicionar novos
            artistContainer.innerHTML = '';

            // Separa os artistas (ex: "Artista A ft. Artista B")
            const artistNames = music.artista.split(/ ft\. | & | e | with |,/i);

            artistNames.forEach((name, index) => {
                const artistName = name.trim();
                const artistSpan = document.createElement('span');
                artistSpan.textContent = artistName;

                // Adiciona evento para CADA span de artista
                artistSpan.addEventListener('mouseenter', () => {
                    const artistInfo = artistsData[artistName];
                    if (artistInfo) {
                        // Preenche o pop-up
                        artistPopup.querySelector('.popup-artist-name').textContent = artistName;
                        artistPopup.querySelector('.popup-artist-bio').textContent = artistInfo.bio;
                        artistPopup.querySelector('.popup-artist-country').textContent = artistInfo.pais;
                        artistPopup.querySelector('.popup-artist-genres').textContent = artistInfo.generos.join(', ');
                        
                        // Mostra o pop-up
                        artistPopup.classList.add('visible');
                    }
                });

                // O evento de saída fica no container pai para não piscar
                // ao mover o mouse entre o nome e o pop-up
                artistInfoContainer.addEventListener('mouseleave', () => {
                    artistPopup.classList.remove('visible');
                });

                artistContainer.appendChild(artistSpan);

                // Adiciona um separador se não for o último artista
                if (index < artistNames.length - 1) {
                    artistContainer.append(' ft. ');
                }
            });

            // Preenche as tags, se existirem
            if (music.tags && music.tags.length > 0) {
                music.tags.forEach(tagText => {
                    const tagElement = document.createElement('span');
                    tagElement.className = 'tag-item';
                    tagElement.textContent = tagText;
                    tagsContainer.appendChild(tagElement);
                });
            }

            // Adiciona o item preenchido ao container de resultados
            resultsContainer.appendChild(resultItemFragment);
        });
    }
});