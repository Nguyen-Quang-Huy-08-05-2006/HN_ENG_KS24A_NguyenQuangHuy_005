class Person {
    private id: number
    private name: string
    private email: string
    private phone: string

    constructor(id: number, name: string, email: string, phone: string) {
        this.id = id
        this.name = name
        this.email = email
        this.phone = phone
    }

    getId(): number {
        return this.id
    }

    getDetails(): string {
        return `ID:${this.id}, Name: ${this.name}, Email:${this.email}, Phone number:${this.phone}`
    }
}

abstract class Book {
    private bookId: number
    title: string
    price: number
    amount: number
    type: string
    isAvailable: boolean

    constructor(bookId: number, title: string, price: number, amount: number, type: string, isAvailable: boolean) {
        this.bookId = bookId
        this.title = title
        this.price = price
        this.amount = amount
        this.type = type
        this.isAvailable = isAvailable
    }

    
    getBookId(): number {
        return this.bookId
    }

    getDetails(): string {
        return `ID: ${this.bookId}, Title: ${this.title}, Price: ${this.price}, Amount: ${this.amount}, Type: ${this.type}, Available: ${this.isAvailable}`
    }

    borrowBook(): void {
        if (this.isAvailable) {
            this.amount--
            if (this.amount === 0) {
                this.isAvailable = false
            }
        } else {
            console.log("Đã hết sách để mượn")
        }
    }

    returnBook(): void {
        this.amount++
        if (this.amount > 0) {
            this.isAvailable = true
        }
    }

    abstract calculateFee(daysLate: number): number;
}

class FictionBook extends Book {
    calculateFee(daysLate: number): number {
        return daysLate * 5000
    }
}

class ScienceBook extends Book {
    calculateFee(daysLate: number): number {
        return daysLate * 10000
    }
}

class HistoryBook extends Book {
    calculateFee(daysLate: number): number {
        return daysLate * 7000
    }
}

class Borrowing {
    transactionId: number
    borrower: Person
    book: Book
    days: number
    totalCost: number

    constructor(transactionId: number, borrower: Person, book: Book, days: number) {
        this.transactionId = transactionId
        this.borrower = borrower
        this.book = book
        this.days = days
        this.totalCost = book.price * days
    }

    getDetails(): string {
        return `Borrowing ID: ${this.transactionId}\n${this.borrower.getDetails()}\n${this.book.getDetails()}\nDays: ${this.days}, Total Cost: ${this.totalCost}`
    }
}

class Repository<T extends Record<string, any>> {
    private items: T[] = []

    add(item: T): void {
        this.items.push(item)
    }

    getAll(): T[] {
        return this.items
    }
}

class LibraryManager {
    booksRepo = new Repository<Book>()
    borrowersRepo = new Repository<Person>()
    borrowingRepo = new Repository<Borrowing>()

    addBook(book: Book): void {
        this.booksRepo.add(book)
    }

    addBorrower(person: Person): Person {
        this.borrowersRepo.add(person)
        return person
    }

    borrowBook(bookId: number, customerId: number, days: number): Borrowing | null {
        const book = this.booksRepo.getAll().find(b => b.getBookId() === bookId && b.isAvailable)
        const borrower = this.borrowersRepo.getAll().find(p => p.getId() === customerId)

        if (book && borrower) {
            book.borrowBook()
            const borrowing = new Borrowing(this.borrowingRepo.getAll().length + 1, borrower, book, days)
            this.borrowingRepo.add(borrowing)
            return borrowing
        }
        console.log("Không thể mượn sách (hết sách hoặc không tìm thấy khách hàng).")
        return null
    }

    returnBook(bookId: number): void {
        const book = this.booksRepo.getAll().find(b => b.getBookId() === bookId)
        if (book) {
            book.returnBook()
        }
    }

    listAvailableBooks(): void {
        const availableBooks = this.booksRepo.getAll().filter(b => b.isAvailable)
        availableBooks.forEach(b => console.log(b.getDetails()))
    }

    listBorrowingByCustomer(customerId: number): void {
        const list = this.borrowingRepo.getAll().filter(b => b.borrower.getId() === customerId)
        list.forEach(b => console.log(b.getDetails()))
    }

    calculateTotalRevenue(): number {
        return this.borrowingRepo.getAll().reduce((sum, b) => sum + b.totalCost, 0)
    }
}

const library = new LibraryManager();

document.getElementById("submitChoice")!.addEventListener("click", handleChoice)
function handleChoice() {
    const choiceInput = document.getElementById("choice") as HTMLInputElement
    const choice = Number(choiceInput.value)
    const resultDiv = document.getElementById("result")!

    switch (choice) {
        case 1: { 
            const id = Number(prompt("Nhập ID người mượn:")!)
            const name = prompt("Nhập tên người mượn:")!
            const email = prompt("Nhập email:")!
            const phone = prompt("Nhập số điện thoại:")!
            const person = new Person(id, name, email, phone)
            library.addBorrower(person)
            resultDiv.innerText = "Đã thêm người mượn."
            break
        }
        case 2: { 
            const id = Number(prompt("Nhập ID sách:")!)
            const title = prompt("Nhập tên sách:")!
            const price = Number(prompt("Nhập giá sách:")!)
            const amount = Number(prompt("Nhập số lượng sách:")!)
            const type = prompt("Nhập thể loại (fiction/science/history):")!.toLowerCase()
            let book: Book
            if (type === "fiction") {
                book = new FictionBook(id, title, price, amount, type, true)
            } else if (type === "science") {
                book = new ScienceBook(id, title, price, amount, type, true)
            } else {
                book = new HistoryBook(id, title, price, amount, type, true)
            }
            library.addBook(book)
            resultDiv.innerText = "Đã thêm sách."
            break
        }
        case 3: { 
            const bookId = Number(prompt("Nhập ID sách:")!)
            const customerId = Number(prompt("Nhập ID người mượn:")!)
            const days = Number(prompt("Nhập số ngày mượn:")!)
            const borrowing = library.borrowBook(bookId, customerId, days)
            if (borrowing) {
                resultDiv.innerText = borrowing.getDetails()
            }
            break
        }
        case 4: { 
            const borrowers = library.borrowersRepo.getAll().map(p => p.getDetails()).join("\n")
            resultDiv.innerText = borrowers || "Không có người mượn nào."
            break
        }
        case 5: {
            const bookId = Number(prompt("Nhập ID sách cần trả:")!)
            library.returnBook(bookId)
            resultDiv.innerText = "Đã trả sách."
            break
        }
        case 6: { 
            const availableBooks = library.booksRepo.getAll()
                .filter(b => b.isAvailable)
                .map(b => b.getDetails()).join("\n")
            resultDiv.innerText = availableBooks || "Không còn sách nào có thể mượn."
            break
        }
        case 7: {
            const customerId = Number(prompt("Nhập ID người mượn:")!)
            const list = library.borrowingRepo.getAll()
                .filter(b => b.borrower.getId() === customerId)
                .map(b => b.book.getDetails()).join("\n")
            resultDiv.innerText = list || "Người này chưa mượn sách nào."
            break
        }
        case 8: { 
            resultDiv.innerText = "Tổng doanh thu: " + library.calculateTotalRevenue()
            break
        }
        case 9: {
        break
        }
        case 10: { 
            resultDiv.innerText = "Chương trình kết thúc."
            break
        }
        default:
            resultDiv.innerText = "Lựa chọn không hợp lệ."
    }
}
