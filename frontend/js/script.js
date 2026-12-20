
const API_URL = "http://127.0.0.1:8000/api/livres";

const tableLivres = document.getElementById("tableLivres");

const livreModal = new bootstrap.Modal(
    document.getElementById("livreModal")
);

let livres = [];

document.getElementById("btnAjouter").addEventListener("click", ouvrirFormulaire);

function afficherMessage(message, type) {
    const alert = document.getElementById("alertMessage");

    alert.className = "alert alert-" + type;
    alert.textContent = message;
    alert.classList.remove("d-none");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

async function lireReponse(response) {
    const data = await response.json();

    if (!response.ok) {
        let message = data.message || "Une erreur est survenue.";

        if (data.errors) {
            message += " " + Object.values(data.errors).flat().join(" ");
        }

        throw new Error(message);
    }

    return data;
}

async function chargerLivres() {
    tableLivres.innerHTML = `
        <tr>
            <td colspan="6" class="text-center py-4">
                Chargement...
            </td>
        </tr>
    `;

    try {
        const response = await fetch(API_URL, {
            headers: {
                "Accept": "application/json"
            }
        });

        livres = await lireReponse(response);

        afficherLivres();

    } catch (error) {
        tableLivres.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger py-4">
                    Impossible de charger les livres.
                </td>
            </tr>
        `;

        afficherMessage(error.message, "danger");
    }
}

function afficherLivres() {
    tableLivres.innerHTML = "";

    document.getElementById("nombreLivres").textContent = livres.length;

    if (livres.length === 0) {
        tableLivres.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-secondary py-5">
                    Aucun livre disponible.
                </td>
            </tr>
        `;

        return;
    }

    livres.forEach(livre => {
        const ligne = document.createElement("tr");

        const valeurs = [
            livre.id,
            livre.titre,
            livre.auteur,
            Number(livre.prix).toFixed(2),
            livre.quantite
        ];

        valeurs.forEach(valeur => {
            const cellule = document.createElement("td");
            cellule.textContent = valeur;
            ligne.appendChild(cellule);
        });

        const actions = document.createElement("td");
        actions.className = "text-center";

        const btnModifier = document.createElement("button");
        btnModifier.className = "btn btn-sm btn-outline-primary me-2";
        btnModifier.innerHTML = '<i class="bi bi-pencil-square"></i>';
        btnModifier.title = "Modifier";

        btnModifier.addEventListener("click", () => {
            modifierLivre(livre);
        });

        const btnSupprimer = document.createElement("button");
        btnSupprimer.className = "btn btn-sm btn-outline-danger";
        btnSupprimer.innerHTML = '<i class="bi bi-trash"></i>';
        btnSupprimer.title = "Supprimer";

        btnSupprimer.addEventListener("click", () => {
            supprimerLivre(livre.id);
        });

        actions.appendChild(btnModifier);
        actions.appendChild(btnSupprimer);

        ligne.appendChild(actions);
        tableLivres.appendChild(ligne);
    });
}

function ouvrirFormulaire() {
    document.getElementById("formLivre").reset();
    document.getElementById("livreId").value = "";

    document.getElementById("modalTitre").textContent = "Ajouter un livre";

    livreModal.show();
}

function modifierLivre(livre) {
    document.getElementById("livreId").value = livre.id;
    document.getElementById("titre").value = livre.titre;
    document.getElementById("auteur").value = livre.auteur;
    document.getElementById("prix").value = livre.prix;
    document.getElementById("quantite").value = livre.quantite;

    document.getElementById("modalTitre").textContent = "Modifier un livre";

    livreModal.show();
}

document.getElementById("formLivre").addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!this.reportValidity()) {
        return;
    }

    const id = document.getElementById("livreId").value;

    const livre = {
        titre: document.getElementById("titre").value.trim(),
        auteur: document.getElementById("auteur").value.trim(),
        prix: Number(document.getElementById("prix").value),
        quantite: Number(document.getElementById("quantite").value)
    };

    const methode = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/${id}` : API_URL;

    try {
        const response = await fetch(url, {
            method: methode,
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(livre)
        });

        const data = await lireReponse(response);

        livreModal.hide();
        this.reset();

        await chargerLivres();

        afficherMessage(
            data.message || "Opération effectuée avec succès.",
            "success"
        );

    } catch (error) {
        afficherMessage(error.message, "danger");
    }
});

async function supprimerLivre(id) {
    const confirmation = confirm(
        "Voulez-vous vraiment supprimer ce livre ?"
    );

    if (!confirmation) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: {
                "Accept": "application/json"
            }
        });

        const data = await lireReponse(response);

        await chargerLivres();

        afficherMessage(
            data.message || "Livre supprimé avec succès.",
            "success"
        );

    } catch (error) {
        afficherMessage(error.message, "danger");
    }
}

chargerLivres();
