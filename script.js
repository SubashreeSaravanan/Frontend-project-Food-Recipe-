document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("userForm");

  
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("name").value;
      const country = document.getElementById("country").value;
      const email = document.getElementById("email").value;
      const mobile = document.getElementById("mobile").value;
      const ingredients = document.getElementById("ingredients").value;

      localStorage.setItem(
        "userInfo",
        JSON.stringify({ name, country, email, mobile, ingredients })
      );

      window.location.href = "recipes.html";
    });
  }

  
  const recipeContainer = document.getElementById("recipes");
  const intro = document.getElementById("userIntro");

  if (recipeContainer && intro) {
    const storedData = JSON.parse(localStorage.getItem("userInfo"));

    if (storedData) {
      const { name, country, ingredients } = storedData;
      intro.innerHTML = `Hi <b>${name.toUpperCase()}</b> from <b>${country.toUpperCase()}</b>! Here are your recipes for <b>${ingredients}</b> 🍳`;

      fetchMultipleRecipes(ingredients);
    } else {
      intro.textContent = "No user info found. Please go back and try again.";
    }
  }
});


async function fetchMultipleRecipes(ingredients) {
  const recipeContainer = document.getElementById("recipes");
  recipeContainer.innerHTML = "<p>Searching recipes...</p>";

  const ingredientList = ingredients
    .split(",")
    .map((ing) => ing.trim())
    .filter((ing) => ing.length > 0);

  if (ingredientList.length === 0) {
    recipeContainer.innerHTML = "<p>Please enter at least one ingredient.</p>";
    return;
  }

  try {
    
    const allResults = await Promise.all(
      ingredientList.map((ing) =>
        fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ing}`).then(
          (res) => res.json()
        )
      )
    );

    // Combine and deduplicate recipes (Union)
    const recipesMap = new Map();
    allResults.forEach((result) => {
      if (result.meals) {
        result.meals.forEach((meal) => {
          recipesMap.set(meal.idMeal, meal);
        });
      }
    });

    const allRecipes = Array.from(recipesMap.values());

    if (allRecipes.length > 0) {
      recipeContainer.innerHTML = allRecipes
        .map(
          (meal) => `
          <div class="recipe-card" onclick="showRecipeDetails('${meal.idMeal}')">
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <h3>${meal.strMeal}</h3>
          </div>
        `
        )
        .join("");
    } else {
      recipeContainer.innerHTML = `<p>No recipes found for "${ingredients}".</p>`;
    }
  } catch (error) {
    console.error(error);
    recipeContainer.innerHTML = `<p>Error fetching recipes. Please try again later.</p>`;
  }
}


async function showRecipeDetails(mealID) {
  const recipeContainer = document.getElementById("recipes");
  recipeContainer.innerHTML = "<p>Loading recipe details...</p>";

  try {
    const response = await fetch(
      `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealID}`
    );
    const data = await response.json();
    const meal = data.meals[0];

    recipeContainer.innerHTML = `
      <div class="recipe-detail">
        <h2>${meal.strMeal}</h2>
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
        <p><strong>Category:</strong> ${meal.strCategory}</p>
        <p><strong>Area:</strong> ${meal.strArea}</p>
        <p><strong>Instructions:</strong></p>
        <p>${meal.strInstructions}</p>
        <a href="${meal.strYoutube}" target="_blank" class="yt-link">▶ Watch on YouTube</a>
        <br><br>
        <button onclick="window.location.reload()">🔙 Back to Recipes</button>
      </div>
    `;
  } catch (error) {
    recipeContainer.innerHTML = `<p>Failed to load recipe details.</p>`;
  }
}
