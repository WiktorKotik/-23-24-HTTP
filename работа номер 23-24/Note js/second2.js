async function fetchWithRetry(url, retries = 3, delay = 800) {
  for (let i = 1; i <= retries; i++) { // Цикл по количеству попыток (от 1 до retries)
    try {
      console.log(`Попытка ${i}/${retries}`); // Выводим номер текущей попытки

      const res = await fetch(url); // Выполняем HTTP-запрос к указанной URL

      if (!res.ok) { // Если ответ не успешный (статус не 2xx)
        if (res.status >= 500 && i < retries) { // Если ошибка на стороне сервера (5xx) и это не последняя попытка
          console.warn(`Сервер ${res.status}, ждём ${delay * i}мс`); // Выводим предупреждение с кодом ошибки и временем задержки
          await new Promise(r => setTimeout(r, delay * i)); // Ждём перед следующей попыткой (задержка увеличивается с каждой попыткой)
          continue; // Переходим к следующей итерации цикла (новой попытке)
        }
        throw new Error(res.status); // Если это последняя попытка или ошибка не 5xx — бросаем ошибку
      }

      const data = await res.json(); // Парсим ответ в JSON
      console.log('Успех на попытке', i); // Выводим сообщение об успехе и номер попытки
      return data; // Возвращаем полученные данные
    } catch (err) { // Обрабатываем ошибки, возникшие при выполнении запроса
      if (i === retries) { // Если это последняя попытка
        console.error('Все попытки провалились:', err.message); // Выводим финальное сообщение об ошибке
        throw err; // Перебрасываем ошибку дальше
      }
      console.warn(`Попытка ${i} ошибка:`, err.message, '→ retry'); // Выводим сообщение об ошибке и готовимся к повторной попытке
      await new Promise(r => setTimeout(r, delay * i)); // Ждём перед следующей попыткой (задержка увеличивается с каждой попыткой)
    }
  }
}

// Пример использования функции
fetchWithRetry('https://dummyjson.com/products?delay=1500&limit=3')
  .then(d => console.log('Получено продуктов:', d.products.length)) // Обрабатываем успешный ответ
  .catch(e => console.error('Финал:', e)); // Обрабатываем финальную ошибку (если все попытки провалились)
