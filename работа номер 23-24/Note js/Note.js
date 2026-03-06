let controller = null; // Инициализируем переменную controller значением null — она будет хранить экземпляр AbortController

async function searchProducts(query) { // Асинхронная функция для поиска продуктов по запросу query
  if (controller) controller.abort(); // Если controller уже существует — прерываем текущий запрос (abort())
  controller = new AbortController(); // Создаём новый экземпляр AbortController для управления запросом

  try {
    console.log(`Поиск: "${query}"`); // Выводим в консоль сообщение о начале поиска с указанием запроса

    // Выполняем HTTP-запрос к API для поиска продуктов
    // Используем encodeURIComponent для безопасного включения query в URL
    // Ограничиваем количество результатов (limit=5)
    const res = await fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(query)}&limit=5`, {
      signal: controller.signal // Передаём сигнал от AbortController для возможности прерывания запроса
    });

    if (!res.ok) throw new Error(res.status); // Если ответ не успешный (status не 200), выбрасываем ошибку с кодом статуса

    const data = await res.json(); // Парсим ответ сервера в JSON

    // Выводим в консоль результаты поиска — массив названий продуктов (titles)
    console.log(`Результат "${query}":`, data.products.map(p => p.title));
  } catch (err) {
    // Обрабатываем ошибки, возникшие во время выполнения запроса
    if (err.name !== 'AbortError') {
      // Если ошибка не связана с прерыванием запроса (AbortError), выводим её в консоль
      console.error(`Ошибка "${query}":`, err.message);
    }
  }
}

// Функция debounce — ограничивает частоту вызова переданной функции fn
// ms — задержка в миллисекундах перед выполнением fn (по умолчанию 600 мс)
function debounce(fn, ms = 600) {
  let timer; // Хранит идентификатор таймера, установленного setTimeout

  return (...args) => { // Возвращает новую функцию, которая принимает любые аргументы (...args)
    clearTimeout(timer); // Очищает предыдущий таймер, если он был установлен
    timer = setTimeout(() => fn(...args), ms); // Устанавливает новый таймер для вызова fn с задержкой ms
  };
}

// Создаём «задебаунсенную» (с ограничением частоты вызовов) версию функции searchProducts
// Задержка между вызовами — 700 мс
const debounced = debounce(searchProducts, 700);

// Примеры
