const form = document.querySelector("#battle-form");
const firstInput = document.querySelector("#first-pokemon");
const secondInput = document.querySelector("#second-pokemon");
const message = document.querySelector("#message");
const battleCount = document.querySelector("#battle-count");
const battleLog = document.querySelector("#battle-log");
const clearAll = document.querySelector("#clear-all");

function updateCount() {
    const count = battleLog.children.length;
    battleCount.textContent = count + (count === 1 ? " battle" : " battles");
}

async function getPokemon(name) {
    const response = await fetch(
        "https://pokeapi.co/api/v2/pokemon/" + encodeURIComponent(name)
    );

    if (!response.ok) {
        throw new Error("No Pokemon named " + name + ".");
    }

    return await response.json();
}

function getTotal(pokemon) {
    let total = 0;

    for (const stat of pokemon.stats) {
        total += stat.base_stat;
    }

    return total;
}

function createPokemon(pokemon, total, winner) {
    const section = document.createElement("div");
    section.className = "pokemon";

    const image = document.createElement("img");
    image.setAttribute("src", pokemon.sprites.front_default);
    image.setAttribute("alt", pokemon.name);

    const name = document.createElement("p");
    name.textContent = pokemon.name;

    if (winner) {
        name.style.color = "green";
    }

    const types = document.createElement("p");
    const typeNames = [];

    for (const item of pokemon.types) {
        typeNames.push(item.type.name);
    }

    types.textContent = typeNames.join(", ");

    const stats = document.createElement("p");
    stats.textContent = "Total stats: " + total;

    section.append(image, name, types, stats);

    return section;
}

function addBattle(first, second) {
    const firstTotal = getTotal(first);
    const secondTotal = getTotal(second);

    const battle = document.createElement("div");
    battle.className = "battle";

    const result = document.createElement("h2");

    if (firstTotal > secondTotal) {
        result.textContent = first.name + " wins!";
    } else if (secondTotal > firstTotal) {
        result.textContent = second.name + " wins!";
    } else {
        result.textContent = "It's a tie!";
    }

    const pair = document.createElement("div");
    pair.className = "pokemon-pair";

    pair.append(
        createPokemon(first, firstTotal, firstTotal > secondTotal),
        createPokemon(second, secondTotal, secondTotal > firstTotal)
    );

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";

    remove.addEventListener("click", function () {
        battle.remove();
        updateCount();
    });

    battle.append(result, pair, remove);
    battleLog.append(battle);
    updateCount();
}

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const firstName = firstInput.value.trim().toLowerCase();
    const secondName = secondInput.value.trim().toLowerCase();

    if (firstName === "" || secondName === "") {
        message.textContent = "Enter a name in both inputs.";
        return;
    }

    if (firstName === secondName) {
        message.textContent = "Choose two different Pokemon.";
        return;
    }

    firstInput.value = "";
    secondInput.value = "";
    message.textContent = "";

    try {
        const pokemon = await Promise.all([
            getPokemon(firstName),
            getPokemon(secondName)
        ]);

        addBattle(pokemon[0], pokemon[1]);
        message.textContent = "";
    } catch (error) {
        if (error instanceof TypeError) {
            message.textContent = "PokeAPI couldn't be reached.";
        } else {
            message.textContent = error.message;
        }
    }
});

clearAll.addEventListener("click", function () {
    battleLog.replaceChildren();
    message.textContent = "";
    updateCount();
});
