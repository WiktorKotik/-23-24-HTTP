async function fetchWithTimeout(url, timeoutMs = 4000) {
  const ctrl = new AbortController(); // Создаём экземпляр AbortController для управления запросом
  const id = setTimeout(() => ctrl.abort(), timeoutMs); // Устанавливаем таймаут: если запрос не завершится за timeoutMs мс, вызываем ctrl.abort()

  try {
    console.log(`Запрос: ${url} (таймаут ${timeoutMs}мс)`); // Выводим информацию о запросе и таймауте в консоль

    const res = await fetch(url, { signal: ctrl.signal }); // Выполняем HTTP-запрос с сигналом от AbortController
    clearTimeout(id); // Если запрос завершился успешно до таймаута — очищаем таймер

    if (!res.ok) throw new Error(res.status); // Если статус ответа не успешный (например, 404, 500), выбрасываем ошибку

    const data = await res.json(); // Парсим ответ сервера в JSON
    console.log('Успех:', data.products?.title || data); // Выводим название первого продукта или весь ответ, если поле products отсутствует
  } catch (err) {
    clearTimeout(id); // Очищаем таймер в случае ошибки

    if (err.name === 'AbortError') {
      console.error(`Таймаут ${timeoutMs}мс`); // Если ошибка связана с прерыванием запроса (таймаут), выводим сообщение о таймауте
    } else {
      console.error('Ошибка:', err.message); // Для других ошибок выводим сообщение об ошибке
    }
  }
}

// Примеры вызова функции с разными URL и таймаутами
fetchWithTimeout('https://dummyjson.com/products?delay=2000&limit=2', 5000);
fetchWithTimeout('https://dummyjson.com/products?delay=6000&limit=2', 3000);

