const API_KEY = "807b05c6e202497da9e35543fd231f88";

let nutritionStats = []; // store nutrition for analytics

async function searchRecipes() {
    const ingredients = document.getElementById("ingredients").value;
    const loader = document.getElementById("loader");
    const recipesContainer = document.getElementById("recipes");

    if (!ingredients) {
        alert("Please enter ingredients!");
        return;
    }

    loader.style.display = "block";
    recipesContainer.innerHTML = "";
    nutritionStats = [];

    try {
        const response = await fetch(
            `https://api.spoonacular.com/recipes/findByIngredients?ingredients=${ingredients}&number=5&cuisine=Indian&apiKey=${API_KEY}`
        );

        const data = await response.json();

        loader.style.display = "none";

        if (data.length === 0) {
            recipesContainer.innerHTML = "<h3>No Indian recipes found!</h3>";
            return;
        }

        displayRecipes(data);

    } catch (error) {
        loader.style.display = "none";
        alert("Error fetching recipes.");
    }
}

function displayRecipes(recipes) {
    const container = document.getElementById("recipes");
    container.innerHTML = "";

    recipes.forEach(recipe => {
        const card = document.createElement("div");
        card.classList.add("recipe-card");

        card.innerHTML = `
            <img src="${recipe.image}" width="100%">
            <h3>${recipe.title}</h3>
            <p>Used: ${recipe.usedIngredientCount}</p>
            <p>Missing: ${recipe.missedIngredientCount}</p>
            <button onclick="getRecipeDetails(${recipe.id})">View Recipe</button>
        `;

        container.appendChild(card);
    });
}

async function getRecipeDetails(id) {
    const loader = document.getElementById("loader");
    loader.style.display = "block";

    const response = await fetch(
        `https://api.spoonacular.com/recipes/${id}/information?includeNutrition=true&apiKey=${API_KEY}`
    );

    const data = await response.json();
    loader.style.display = "none";

    showRecipeDetails(data);
    collectNutritionData(data);
}

function showRecipeDetails(recipe) {
    const container = document.getElementById("recipes");

    let stepsHTML = "";

    if (recipe.analyzedInstructions.length > 0) {
        recipe.analyzedInstructions[0].steps.forEach(step => {
            stepsHTML += `<li>${step.step}</li>`;
        });
    } else {
        stepsHTML = "<li>No instructions available</li>";
    }

    // Extract nutrition
    const nutrients = recipe.nutrition.nutrients;

    const calories = nutrients.find(n => n.name === "Calories")?.amount || 0;
    const protein = nutrients.find(n => n.name === "Protein")?.amount || 0;
    const fat = nutrients.find(n => n.name === "Fat")?.amount || 0;
    const carbs = nutrients.find(n => n.name === "Carbohydrates")?.amount || 0;

    container.innerHTML = `
        <div class="recipe-detail">
            <h2>${recipe.title}</h2>
            <img src="${recipe.image}" width="300">

            <h3>🥗 Nutrition Information:</h3>
            <p>Calories: ${calories} kcal</p>
            <p>Protein: ${protein} g</p>
            <p>Fat: ${fat} g</p>
            <p>Carbohydrates: ${carbs} g</p>

            <h3>📝 Ingredients:</h3>
            <ul>
                ${recipe.extendedIngredients.map(i => `<li>${i.original}</li>`).join("")}
            </ul>

            <h3>👨‍🍳 Step-by-Step Instructions:</h3>
            <ol>
                ${stepsHTML}
            </ol>

            <button onclick="searchRecipes()">⬅ Back</button>
        </div>
    `;
}

function collectNutritionData(recipe) {
    const nutrients = recipe.nutrition.nutrients;

    const calories = nutrients.find(n => n.name === "Calories")?.amount || 0;

    nutritionStats.push({
        title: recipe.title,
        calories: calories
    });

    generateAnalytics();
}

function generateAnalytics() {
    const ctx = document.getElementById('ingredientChart');

    if (nutritionStats.length === 0) return;

    const labels = nutritionStats.map(r => r.title);
    const calorieData = nutritionStats.map(r => r.calories);

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Calories (kcal)',
                data: calorieData
            }]
        }
    });
}