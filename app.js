const app = Vue.createApp({

    data() {
        return {

            message: "SkillSpring",
            description: "Discover activities. Learn new skills.",

        
            // Array containing the lessons available on SkillSpring.
// Each lesson is an object with its own details.

    // Lessons are now loaded from the Node.js backend
    lessons: [],


// CHALLENGE - TEACHERS
// Stores teacher records retrieved from MongoDB
teachers: [],

// Stores the selected teacher's ID
selectedTeacher: "",



 // CHALLENGE - BACKEND SEARCH
 // Stores the text entered in the search box
 searchQuery: "",

    // WEEK 4 - TASK 4.6
    // Determines which lesson property to sort by
    sortType: "price",

    // true = ascending, false = descending
    sortAscending: true,


        // Stores the IDs of lessons added to the shopping cart
            cart: [],

        // Controls whether the shopping cart page is displayed
            displayCart: false,

         // Stores the customer's checkout information
            order: {
             name: "",
             phone: ""
            }

        }
    },

     /*
        WEEK 4 - TASK 4.5
        Automatically fetch lesson data when
        the Vue application is created.
    */
    
created() {
    // Load all lessons when the application starts
    this.fetchData();

    // Load teachers for the dropdown
    this.fetchTeachers();
},


    computed: {

    // Returns the number of lessons in the shopping cart
    numberOfItems() {
        return this.cart.length;
    },
 /*
        Checks whether checkout can proceed.

        Both customer name and phone number must
        contain text, and the cart must not be empty.

        trim() removes spaces from the beginning
        and end of a string.
    */
    
canCheckout() {
    const name = this.order.name.trim();
    const phone = this.order.phone.trim();

    // Accept letters and spaces only
    const validName = /^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name);

    // Accept digits only
    const validPhone = /^[0-9]+$/.test(phone);

    // Require valid details and at least one lesson
    return validName && validPhone && this.cart.length > 0;
},


    
    /*
        WEEK 4 - TASK 4.6
        Sort lessons by price, availability,
        subject or location.
    */
    sortedLessons() {

        // Copy the array to avoid changing the original
        const sorted = [...this.lessons];

        // Sort according to the selected property
        sorted.sort((a, b) => {

            let comparison = 0;

            if (this.sortType === "price" ||
                this.sortType === "availability") {

                // Compare numerical values
                comparison = a[this.sortType] - b[this.sortType];

            } else {

                // Compare text values alphabetically
                comparison = a[this.sortType].localeCompare(
                    b[this.sortType]
                );
            }

            // Reverse the order if descending is selected
            return this.sortAscending ? comparison : -comparison;
        });

        return sorted;
    }


    

},
   
methods: {


/*
    CHALLENGE - TEACHERS
    Retrieve all teachers from the Express backend.
*/
async fetchTeachers() {
    try {
        const url =
            "https://m00881178-skillspring-backend.onrender.com/teachers";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to fetch teachers");
        }

        // Store teacher records in Vue
        this.teachers = await response.json();

        console.log("Teachers fetched successfully:", this.teachers);

    } catch (error) {
        console.error("Error fetching teachers:", error);
    }
},



/*
    CHALLENGE - TEACHERS
    Retrieve lessons taught by the selected teacher.
*/
async fetchTeacherLessons() {

    // Show all lessons when no teacher is selected
    if (this.selectedTeacher === "") {
        await this.fetchData();
        return;
    }

    try {
        const url =
            "https://m00881178-skillspring-backend.onrender.com/teachers/" +
            this.selectedTeacher + "/lessons";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to fetch teacher lessons");
        }

        const result = await response.json();

        // Display only the selected teacher's lessons
        this.lessons = result.lessons;

        console.log("Teacher lessons:", result.teacherName, this.lessons);

    } catch (error) {
        console.error("Error fetching teacher lessons:", error);
    }
},


async updateLesson(lessonId, updates) {
    try {
        const response = await fetch(
            "https://m00881178-skillspring-backend.onrender.com/lessons/" + lessonId,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updates)
            }
        );

        if (!response.ok) {
            throw new Error("Failed to update lesson");
        }

        return await response.json();

    } catch (error) {
        console.error("Error updating lesson:", error);
        throw error;
    }
},

    
/*
    WEEK 5 - TASK 5.4
    Returns the full URL of a lesson image
    hosted on the Node.js backend.
*/

imageAddress(lesson) {
    return "https://m00881178-skillspring-backend.onrender.com/" + lesson.image;
},


    
    /*
        WEEK 4 - TASK 4.5
        Fetch lesson data from the backend server.
    */
    async fetchData() {
        try {
            
 // Address of our deployed SkillSpring backend
 const url = "https://m00881178-skillspring-backend.onrender.com/lessons";

            // Send a GET request to the backend
            const response = await fetch(url);

            // Check whether the request succeeded
            if (!response.ok) {
                throw new Error("Failed to fetch lessons");
            }

            // Convert the JSON response into JavaScript data
            this.lessons = await response.json();

            console.log("Lessons fetched successfully:", this.lessons);

        } catch (error) {
            console.error("Error fetching lessons:", error);
        }
    },


/*
    CHALLENGE - BACKEND SEARCH
    Searches lessons through the Express API.
*/
async searchLessons() {
    // Remove unnecessary spaces
    const query = this.searchQuery.trim();

    // If search is empty, display all lessons
    if (query === "") {
        await this.fetchData();
        return;
    }

    try {
        // Send the search term to the backend
        const url =
            "https://m00881178-skillspring-backend.onrender.com/search?query=" +
            encodeURIComponent(query);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to search lessons");
        }

        // Display the matching lessons
        this.lessons = await response.json();

        console.log("Search results:", this.lessons);

    } catch (error) {
        console.error("Search error:", error);
    }
},



    /*
        Adds the selected lesson to the shopping cart.

        The lesson parameter identifies which lesson
        the user clicked.
    */
    addToCart(lesson) {

        // Only add a lesson when spaces are available
        if (this.canAddToCart(lesson)) {

            // Store the selected lesson's ID
            this.cart.push(lesson.id);

            // Reduce available spaces for that lesson
            lesson.availability--;
        }
    },

    /*
        Checks whether the selected lesson has
        spaces remaining.

        Returns true if spaces are available,
        otherwise returns false.
    */
    canAddToCart(lesson) {
        return lesson.availability > 0;
    },
    
    
/*
    WEEK 3 - TASK 3.5

    Counts how many times a particular lesson
    appears in the shopping cart.

    For example:
    cart = [1001, 1001, 1003]

    cartItemCount(1001) returns 2.
    cartItemCount(1003) returns 1.
*/
cartItemCount(lessonId) {

    // Start counting from zero
    let count = 0;

    // Loop through every lesson ID in the cart
    for (let id of this.cart) {

        // Increase the count when the IDs match
        if (id === lessonId) {
            count++;
        }
    }

    // Return the number of matching lessons
    return count;
},


/*
    Removes one copy of the selected lesson
    from the shopping cart.

    The available spaces increase by one
    when a lesson is removed.
*/
removeFromCart(lesson) {

    // Find the position of the lesson ID in the cart
    const index = this.cart.indexOf(lesson.id);

    // Only remove the lesson if it exists in the cart
    if (index !== -1) {

        // Remove one occurrence of the lesson ID
        this.cart.splice(index, 1);

        // Restore one available space
        lesson.availability++;
    }
},



    /*
        Switches between the lesson listing
        and shopping cart views.
    */
   
/*
    Switches between the lessons page
    and the shopping cart page.
*/
showCart() {
    this.displayCart = !this.displayCart;
},

/*
    Confirms the customer's order.

    The order can only proceed if the
    checkout information is complete.
*/

/*
    WEEK 5 - TASK 5.5
    Send the customer's order to the Express backend.
*/
async checkout() {

    // Prevent checkout if validation fails
    if (!this.canCheckout) {
        return;
    }

    // Store the customer's name
    const customerName = this.order.name.trim();

    // Prepare the order data for the backend
    const orderData = {
        name: customerName,
        phone: this.order.phone.trim(),
        cart: [...this.cart]
    };

    try {
        // Send the order to the backend
        
const response = await fetch("https://m00881178-skillspring-backend.onrender.com/orders", {

            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(orderData)
        });

        // Check whether the server accepted the order
        if (!response.ok) {
            throw new Error("Order submission failed");
        }

        // Display confirmation only after success
        alert("Thank you, " + customerName +
              "! Your SkillSpring order has been confirmed.");

        // Empty the shopping cart
        this.cart = [];


// Refresh lessons after the backend confirms the order
// This retrieves the latest availability from MongoDB
await this.fetchData();


        // Clear the customer information
        this.order.name = "";
        this.order.phone = "";

        // Return to the lessons page
        this.displayCart = false;

    } catch (error) {
        console.error("Checkout error:", error);

        alert("Sorry, your order could not be submitted. Please try again.");
    }
}


}


})

app.mount("#app")