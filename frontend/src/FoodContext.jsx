
import React, { createContext, useContext, useEffect, useState } from 'react';

const FoodContext = createContext(null);

const API_URL = 'http://localhost:5000/api/foods';

function formatFood(food) {
  return {
    ...food,
    id: food._id || food.id
  };
}

function getAuthHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  };
}

export function FoodProvider({ children }) {
  const [foods, setFoods] = useState([]);

  // LOAD FOODS
  useEffect(() => {
    async function loadFoods() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error('Foods load garna milena');
        }

        const data = await response.json();

        setFoods((data.foods || []).map(formatFood));

      } catch (error) {
        console.error('Food loading error:', error);
      }
    }

    loadFoods();
  }, []);

  // ADD FOOD
  async function addFood(food) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(food)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Food add garna milena');
      }

      const savedFood = data.food || data;

      setFoods((oldFoods) => [...oldFoods, formatFood(savedFood)]);

    } catch (error) {
      console.error(error);
      alert('Food save garna error भयो!');
    }
  }

  // UPDATE FOOD
  async function updateFood(updatedFood) {
    try {
      const response = await fetch(`${API_URL}/${updatedFood.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedFood)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Food update garna milena');
      }

      const savedFood = data.food || data;

      setFoods((oldFoods) =>
        oldFoods.map((food) =>
          food.id === updatedFood.id ? formatFood(savedFood) : food
        )
      );

    } catch (error) {
      console.error(error);
      alert('Food update garna error भयो!');
    }
  }

  // DELETE FOOD
  async function deleteFood(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error('Food delete garna milena');
      }

      setFoods((oldFoods) =>
        oldFoods.filter((food) => food.id !== id)
      );

    } catch (error) {
      console.error(error);
      alert('Food delete garna error भयो!');
    }
  }

  return (
    <FoodContext.Provider value={{ foods, addFood, updateFood, deleteFood }}>
      {children}
    </FoodContext.Provider>
  );
}

export function useFoods() {
  return useContext(FoodContext);
}
