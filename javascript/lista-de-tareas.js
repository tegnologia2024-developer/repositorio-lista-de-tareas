console.log("Lista de tareas");
/*
    SELECCIÓN DE ELEMENTOS
*/
//Navegation mode dark, light and system
const containerModeDrakLightSystem = document.getElementById("modeDrakLightSystem");
const spanModeDarkLightSystem = document.querySelectorAll("[data-mode]");
//Formulario
const form = document.getElementById("form");
//Template
const containerTemplateUl = document.getElementById("container-template-ul");
const templateUl = document.getElementById("template-ul");
const fragment = document.createDocumentFragment();

//Navegation category
const navegationCategory = document.getElementById("navegation-category");
const buttonCategory = document.querySelectorAll(".button-category")



//Varibales globales
let tasks = [];
let filterButtonCategoryTasks = "all"; 

/*
    EVENTO DOMCONTENTLOADED
*/
document.addEventListener("DOMContentLoaded",() => {
    //Caragar el modo oscuro, cargar lo que hay en el localStorage
    const savedMode = localStorage.getItem("color-scheme") || "system";
    modeDarkLightSystem(savedMode);
    //Cargar las tareas que hay en el localStorage
    if (localStorage.getItem("tasksList")) {
        tasks = JSON.parse(localStorage.getItem("tasksList"));
    }
    //Actualizar la tareas en el localSorage
    showTasks();
});

//Evento submite para el fomulario
form.addEventListener("submit",(e) => {
    e.preventDefault();
    //Ejecutar la funcíón para crear la tarea.
    createTask();  
});

/*
    DELEGACIÓN DE EVENTOS
*/
//Evento click para el modo Dark, Light, System
containerModeDrakLightSystem.addEventListener("click",(e) => {
    if (e.target.closest("[data-mode]")) {
        const mode = e.target.dataset.mode;
        modeDarkLightSystem(mode);
    }
});
//Evento click al contenedro correspondiente para optimización
containerTemplateUl.addEventListener("click",(e) => {
    if (e.target.closest(".span-edit")) {
        editTask(e);
    }else if (e.target.closest(".btn-check-edit")) {
        e.preventDefault();
        addEditTask(e);
    }else if (e.target.closest(".span-close")) {
        changeState(e);
    }else if (e.target.closest(".span-delete")) {
        deleteTask(e);
    }
});
//Evento click para el contendor navegation category
navegationCategory.addEventListener("click",(e) => {
    if (e.target.closest(`[data-filter]`)) {
        filterButtonCategory(e);
    }
})


/*
    FUNCIOONES 
*/
//Función para manejar el modo dark, light, y system
const modeDarkLightSystem = (mode) => {
    if (mode === "dark") {
        document.documentElement.classList.add("dark");
        localStorage.setItem("color-scheme","dark");
    }else if (mode === "light") {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("color-scheme","light");
    }else {
        modeSystem();
        localStorage.removeItem("color-scheme");
    }
    //Ejecutra la función para cmabira los estilos del modo que ste activo
    modeLightDarkSystemActive(mode);
}

//Logica para el modo system
const modeSystem = ()=> {
    if (window.matchMedia(`(prefers-color-scheme: dark)`).matches) {
        document.documentElement.classList.add("dark");
    }else {
        document.documentElement.classList.remove("dark");
    }
}

//Lógica para cambira el fondo de los span del modo dark, light, system 
const modeLightDarkSystemActive = (mode) => {
    const modeActve = document.querySelector(`[data-mode="${mode}"]`);
    
    spanModeDarkLightSystem.forEach((item) => {
        item.classList.remove("bg-span-mode");
    });
    if (modeActve) {
        modeActve.classList.add("bg-span-mode");
    }
}

//Función para crear la tarea y agregarla al arreglo global
const createTask = () => {
    const inputValue = new FormData(form);
    const valueTask = inputValue.get("tarea").trim();
    const addTask = {
        id: crypto.randomUUID(),
        value: valueTask,
        state: false
    }
    //Evaluar si se va enviar una tarea vacía no es permitido
    if (!valueTask) {
        form.querySelector(".message").classList.remove("hidden");
        return console.log(`No se puede agregra un formato vacío`);
    }else {
        form.querySelector(".message").classList.add("hidden");
    }
    //Agregamaos al arreglo global la tarea 
    tasks.push(addTask);
    //Limpiar el input
    form.reset();

    //Volver a focusiar el input
    form.querySelector(".input-task").focus();

    //Ejecutra la función para pintar las tareas
    showTasks();
}
//Función para mostrar las tareas
const showTasks = () => {
    containerTemplateUl.textContent = "";

    //Filtrar por categoria
    const taskToReenderFilter = tasks.filter((item) => {
        if (filterButtonCategoryTasks === "complete") {
            return item.state === true;
        }else if (filterButtonCategoryTasks === "pending") {
            return item.state === false;
        }else {
            return true
        }
    });

    //Recorremos el filter
    taskToReenderFilter.forEach((item) => {
        const cloneTemplateUl = templateUl.content.cloneNode(true);
        cloneTemplateUl.querySelector("li").dataset.id = item.id;
        cloneTemplateUl.querySelector(".task").textContent = item.value;
        cloneTemplateUl.querySelector(".span-edit").dataset.id = item.id;
        cloneTemplateUl.querySelector(".span-close").dataset.id = item.id;

        if (item.state === true) {
            cloneTemplateUl.querySelector(".span-close").textContent = "check";
            cloneTemplateUl.querySelector(".span-close").classList.replace("text-textSpanClose-red","text-textSpanCheck-green");
            cloneTemplateUl.querySelector(".task").classList.add("line-through");
        }else {
            cloneTemplateUl.querySelector(".span-close").textContent = "close_small";
            cloneTemplateUl.querySelector(".span-close").classList.replace("text-textSpanCheck-green","text-textSpanClose-red");
            cloneTemplateUl.querySelector(".task").classList.remove("line-through");
        }

        cloneTemplateUl.querySelector(".span-delete").dataset.id = item.id
        cloneTemplateUl.querySelector(".btn-check-edit").dataset.id = item.id;

        fragment.appendChild(cloneTemplateUl);
    });
    containerTemplateUl.appendChild(fragment);
    //Guardaar en el local storages
    localStorage.setItem("tasksList",JSON.stringify(tasks));
}

//Función para editar una tarea
const editTask = (e) => {
    e.preventDefault();
    //Accedo al li, para poder accder a su hermano siguiente
    const liTaskId = e.target.closest(".li-task");

    //Accedo a su hermnao siguiente, para cambira la clase  
    const formEditTask = liTaskId.nextElementSibling;
    formEditTask.classList.toggle("hidden");
    formEditTask.classList.toggle("flex");
}

//Función para editar la tarea 
const addEditTask = (e) => {
    //accedo al input al hacer click al bnt-edit-task accedoa su hermano anterior 
    const inputNewTaskEdit = e.target.previousElementSibling;
    //Accedo al form que es el contendor padre del btn-chek-edit, para editar al value del input
    const formEdit = e.target.parentElement.parentElement;

    //Obtener el value del input con FormData
    const inputValueNewTask = new FormData(formEdit);
    //Accedo al valor del input
    const valueNewTask = inputValueNewTask.get("newTask").trim();

    //Evaluar para no agregar una tarea vacia
    if (!valueNewTask) {
        formEdit.querySelector(".message-edit-task").classList.remove("hidden");
        return console.log(`No se puede agregra un formato vacío`);
    }else {
        formEdit.querySelector(".message-edit-task").classList.add("hidden");
    }
    //accedemos a cada una de las tareas y las guardamos en un variable
    const newTaskIdEdit = e.target.dataset.id;
    //reescribimos el array y lo transformamos on el map
    tasks = tasks.map((item) => {
        //Evalumaos si la tarea que se cliqueo es igual al btn-check-edit
        if (item.id === newTaskIdEdit) {
            //Si se cumple la condición desestructura cada una de las tareas, y el value es igual al valor del nuevo input
            return {...item, value: valueNewTask};
            //Return item.value = valueNewTask;
        }
        //Si no concide deja la tarea como esta. 
        return item;
    });
    //Ejecutar la función para actualizar la tarea. 
    showTasks();
}

//Funcón para cambiar el estado a true y vicerversa
const changeState = (e) => {
    //Accedo al id del btn-close
    const stateTaskId = e.target.dataset.id;
    //Se reescribe denuevo el array con le neuvo satado y transfomando el array
    tasks = tasks.map((item) => {
        //Evalumaos la condición si la tarea con el id es estrictamente igula al btn-close se ejecuta la condición
        if (item.id === stateTaskId) {
            //El item.state lo igulamos a lo diferente de item.state, es decir cambiamos el estado por el opuesto
            //item.state = !item.state;
            return {...item, state: !item.state};
        }
        //Si no, deja el estado tal cual. 
        return item;
    });
    //Ejecutar la función para actualizar el HTML
    showTasks();
}

//Función para eliminar la tarea
const deleteTask = (e) => {
    console.log(`Seeleimino la tara, dio clic al botón: ${e.target.dataset.id}`);
    const taskDeleteId = e.target.dataset.id;
    tasks = tasks.filter((item) => {
        return item.id !== taskDeleteId;
    });
    showTasks();
}

//Función para filtrar por categoría 
const filterButtonCategory = (e) => {
    //Igualar a la variable global que tiene cada uno de los filtros
    filterButtonCategoryTasks = e.target.dataset.filter;
    //Guardar en una variable el botón que se cliqueo, botón activo
    const buttonCategoryActive = document.querySelector(`[data-filter="${filterButtonCategoryTasks}"]`);
    //Ejecutar la funcón apra actulizar el estado de cada uno de las tareas
    showTasks();
    //Recorrer cada uno de los botones
    buttonCategory.forEach((item) => {
        item.classList.remove("bg-buttonCategoryActive");
        item.classList.add("bg-buttonCategory-blue")
    });
    //Evaluar si deverdad se hace clic al botón
    if (buttonCategoryActive) {
        buttonCategoryActive.classList.add("bg-buttonCategoryActive");
    }
}