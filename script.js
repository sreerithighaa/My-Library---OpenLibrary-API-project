const SEARCH_API =
    "https://openlibrary.org/search.json";

const OPEN_LIBRARY_API =
    "https://openlibrary.org";




let library =
    JSON.parse(localStorage.getItem("myLibrary")) || [];



function saveLibrary() {

    localStorage.setItem(
        "myLibrary",
        JSON.stringify(library)
    );
}

function getCoverUrl(coverId, size = "L") {

    if (!coverId) {

        return "https://via.placeholder.com/300x450?text=No+Cover";
    }

    return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

const bookshelf =
    document.getElementById("bookshelf");

const emptyLibrary =
    document.getElementById("emptyLibrary");

const bookCount =
    document.getElementById("bookCount");


function renderLibrary(filter = "all") {

    if (!bookshelf) return;


    bookshelf.innerHTML = "";


    let booksToDisplay = library;


    if (filter === "read") {

        booksToDisplay =
            library.filter(
                book => book.status === "read"
            );
    }


    if (filter === "unread") {

        booksToDisplay =
            library.filter(
                book => book.status === "unread"
            );
    }


    bookCount.textContent =
        library.length;


    if (booksToDisplay.length === 0) {

        emptyLibrary.style.display = "flex";

        return;

    }


    emptyLibrary.style.display = "none";


    /*
        Put 7 books on each physical shelf.
    */

    for (
        let i = 0;
        i < booksToDisplay.length;
        i += 7
    ) {

        const shelf =
            document.createElement("div");

        shelf.className = "shelf-row";


        const books =
            document.createElement("div");

        books.className = "books";


        const currentBooks =
            booksToDisplay.slice(i, i + 7);


        currentBooks.forEach(book => {

            const bookElement =
                createShelfBook(book);

            books.appendChild(
                bookElement
            );
        });


        shelf.appendChild(books);

        bookshelf.appendChild(shelf);
    }
}


function createShelfBook(book) {

    const element =
        document.createElement("div");

    element.className = "book";


    const image =
        document.createElement("img");


    image.src =
        book.cover;


    image.alt =
        `${book.title} cover`;


    element.appendChild(image);


    element.addEventListener(
        "click",
        () => openBookModal(book.id)
    );


    return element;
}

const filterButtons =
    document.querySelectorAll(".filter");


filterButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            filterButtons.forEach(
                btn => {
                    btn.classList.remove(
                        "active"
                    );
                }
            );


            button.classList.add(
                "active"
            );


            renderLibrary(
                button.dataset.filter
            );
        }
    );
});


const mainSearchForm =
    document.getElementById(
        "mainSearchForm"
    );


if (mainSearchForm) {

    mainSearchForm.addEventListener(
        "submit",
        event => {

            event.preventDefault();


            const input =
                document.getElementById(
                    "mainSearchInput"
                );


            const query =
                input.value.trim();


            if (!query) return;


            window.location.href =
                `search.html?q=${encodeURIComponent(query)}`;
        }
    );
}

const searchForm =
    document.getElementById(
        "searchForm"
    );


if (searchForm) {

    searchForm.addEventListener(
        "submit",
        event => {

            event.preventDefault();


            const input =
                document.getElementById(
                    "searchInput"
                );


            const query =
                input.value.trim();


            if (!query) return;


            searchBooks(query);
        }
    );


    /*
        If the user searched from the
        main page, automatically search here.
    */

    const params =
        new URLSearchParams(
            window.location.search
        );


    const query =
        params.get("q");


    if (query) {

        document.getElementById(
            "searchInput"
        ).value = query;


        searchBooks(query);
    }
}

async function searchBooks(query) {

    const resultsContainer =
        document.getElementById(
            "searchResults"
        );


    const message =
        document.getElementById(
            "resultsMessage"
        );


    resultsContainer.innerHTML = "";

    message.textContent =
        "SEARCHING...";


    try {

        const url =
            `${SEARCH_API}?q=${encodeURIComponent(query)}&limit=20`;


        const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                "Open Library request failed."
            );
        }


        const data =
            await response.json();


        const results =
            data.docs || [];


        if (results.length === 0) {

            message.textContent =
                "No books found.";

            return;
        }


        message.textContent =
            `${results.length} BOOKS FOUND`;


        results.forEach(book => {

            const result =
                createSearchResult(book);


            resultsContainer.appendChild(
                result
            );
        });


    } catch (error) {

        console.error(error);


        message.textContent =
            "Something went wrong while searching.";
    }
}


function createSearchResult(book) {

    const container =
        document.createElement("article");


    container.className =
        "search-result";


    const cover =
        document.createElement("img");


    cover.className =
        "result-cover";


    cover.src =
        getCoverUrl(book.cover_i);


    cover.alt =
        `${book.title} cover`;


    const title =
        document.createElement("h2");


    title.className =
        "result-title";


    title.textContent =
        book.title;


    const author =
        document.createElement("p");


    author.className =
        "result-author";


    author.textContent =
        book.author_name
            ? book.author_name[0]
            : "Unknown author";


    const year =
        document.createElement("p");


    year.className =
        "result-author";


    if (book.first_publish_year) {

        year.textContent =
            `First published ${book.first_publish_year}`;
    }


    const addButton =
        document.createElement("button");


    addButton.className =
        "add-result";


    /*
        Use the Open Library Work ID
        to identify the book.
    */

    const workId =
        book.key;


    const existingBook =
        library.find(
            item =>
                item.workId === workId
        );


    if (existingBook) {

        addButton.textContent =
            "ADDED ✓";

        addButton.classList.add(
            "added"
        );

    } else {

        addButton.textContent =
            "+ ADD TO LIBRARY";
    }


    addButton.addEventListener(
        "click",
        () => addBook(book, addButton)
    );


    container.appendChild(cover);

    container.appendChild(title);

    container.appendChild(author);

    container.appendChild(year);

    container.appendChild(addButton);


    return container;
}


async function addBook(book, button) {

    /*
        Prevent duplicates.
    */

    const alreadyExists =
        library.some(
            item =>
                item.workId === book.key
        );


    if (alreadyExists) return;


    button.textContent =
        "ADDING...";


    button.disabled =
        true;


    let description =
        "No description available.";


    /*
        Open Library gives us a Work ID
        such as /works/OL123W.

        Fetch the Work to get its description.
    */

    if (book.key) {

        try {

            const workResponse =
                await fetch(
                    `${OPEN_LIBRARY_API}${book.key}.json`
                );


            if (workResponse.ok) {

                const work =
                    await workResponse.json();


                if (work.description) {

                    if (
                        typeof work.description ===
                        "string"
                    ) {

                        description =
                            work.description;

                    } else {

                        description =
                            work.description.value;
                    }
                }
            }

        } catch (error) {

            console.log(
                "Could not get description."
            );
        }
    }


    const newBook = {

        /*
            Our own ID.
        */

        id:
            Date.now().toString(),


        /*
            Open Library Work ID.
        */

        workId:
            book.key,


        title:
            book.title,


        author:
            book.author_name
                ? book.author_name.join(", ")
                : "Unknown author",


        cover:
            getCoverUrl(book.cover_i),


        description:
            description,


        publishYear:
            book.first_publish_year || null,


        status:
            "unread",


        rating:
            0,


        review:
            ""
    };


    library.push(
        newBook
    );


    saveLibrary();


    button.textContent =
        "ADDED ✓";


    button.classList.add(
        "added"
    );


    button.disabled =
        false;
}

const modal =
    document.getElementById(
        "bookModal"
    );


const closeModalButton =
    document.getElementById(
        "closeModal"
    );


const modalOverlay =
    document.querySelector(
        ".modal-overlay"
    );


let selectedBookId =
    null;


function openBookModal(bookId) {

    const book =
        library.find(
            item =>
                item.id === bookId
        );


    if (!book) return;


    selectedBookId =
        bookId;


    document.getElementById(
        "modalCover"
    ).src =
        book.cover;


    document.getElementById(
        "modalTitle"
    ).textContent =
        book.title;


    document.getElementById(
        "modalAuthor"
    ).textContent =
        book.author;


    document.getElementById(
        "modalDescription"
    ).textContent =
        book.description;


    document.getElementById(
        "reviewInput"
    ).value =
        book.review;


    updateStatusButtons(
        book.status
    );


    updateStars(
        book.rating
    );


    modal.classList.remove(
        "hidden"
    );


    document.body.style.overflow =
        "hidden";
}


function closeModal() {

    modal.classList.add(
        "hidden"
    );


    document.body.style.overflow =
        "";
}


if (closeModalButton) {

    closeModalButton.addEventListener(
        "click",
        closeModal
    );
}


if (modalOverlay) {

    modalOverlay.addEventListener(
        "click",
        closeModal
    );
}


document.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Escape" &&
            modal &&
            !modal.classList.contains(
                "hidden"
            )
        ) {

            closeModal();
        }
    }
);


const statusButtons =
    document.querySelectorAll(
        ".status-btn"
    );


statusButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            if (!selectedBookId) return;


            const book =
                library.find(
                    item =>
                        item.id ===
                        selectedBookId
                );


            if (!book) return;


            book.status =
                button.dataset.status;


            saveLibrary();


            updateStatusButtons(
                book.status
            );


            renderLibrary();
        }
    );
});


function updateStatusButtons(status) {

    statusButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.status ===
            status
        );
    });
}


const starButtons =
    document.querySelectorAll(
        "#stars button"
    );


starButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            if (!selectedBookId) return;


            const book =
                library.find(
                    item =>
                        item.id ===
                        selectedBookId
                );


            if (!book) return;


            const rating =
                Number(
                    button.dataset.rating
                );


            book.rating =
                rating;


            saveLibrary();


            updateStars(
                rating
            );
        }
    );
});


function updateStars(rating) {

    starButtons.forEach(button => {

        const buttonRating =
            Number(
                button.dataset.rating
            );


        button.classList.toggle(
            "active",
            buttonRating <= rating
        );
    });
}


const saveReviewButton =
    document.getElementById(
        "saveReview"
    );


if (saveReviewButton) {

    saveReviewButton.addEventListener(
        "click",
        () => {

            if (!selectedBookId) return;


            const book =
                library.find(
                    item =>
                        item.id ===
                        selectedBookId
                );


            if (!book) return;


            const review =
                document.getElementById(
                    "reviewInput"
                ).value;


            book.review =
                review;


            saveLibrary();


            saveReviewButton.textContent =
                "SAVED ✓";


            setTimeout(
                () => {

                    saveReviewButton.textContent =
                        "SAVE REVIEW";

                },
                1500
            );
        }
    );
}


const deleteButton =
    document.getElementById(
        "deleteBook"
    );


if (deleteButton) {

    deleteButton.addEventListener(
        "click",
        () => {

            if (!selectedBookId) return;


            const book =
                library.find(
                    item =>
                        item.id ===
                        selectedBookId
                );


            if (!book) return;


            const confirmed =
                confirm(
                    `Remove "${book.title}" from your library?`
                );


            if (!confirmed) return;


            library =
                library.filter(
                    item =>
                        item.id !==
                        selectedBookId
                );


            saveLibrary();


            closeModal();


            renderLibrary();
        }
    );
}




if (bookshelf) {

    renderLibrary();
}