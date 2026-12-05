//validation configuration
interface Validatable {
    value: string | number;
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
}

function validate(validatableInput: Validatable) {
    let isValid = true;
    let value = validatableInput.value;
    if(validatableInput.required) {
        isValid = isValid && value.toString().trim().length !== 0;
    }
    if(validatableInput.minLength != null && typeof value === "string") {
        isValid = isValid && value.length >= validatableInput.minLength
    }
    if(validatableInput.maxLength != null && typeof value === "string") {
        isValid = isValid && value.length <= validatableInput.maxLength;
    }
    if(validatableInput.min !=null && typeof value === "number") {
        isValid = isValid && +value >= validatableInput.min;
    }
    if(validatableInput.max !=null && typeof value === "number") {
        isValid = isValid && +value <= validatableInput.max;
    }

    return isValid;
}

//listener type
type Listener = (items: Project[]) => void

//enum for project status
enum ProjectStatus {Active, Finished}

//Project class
class Project {
    constructor(public id: string, public title: string, 
        public description: string, public people: number, public status: ProjectStatus){}
}

//Project State Management
class ProjectState {
    private Projects: Project[] = [];
    private listeners: Listener[] = [];
    private static instance: ProjectState;

    private constructor(){}

    addProject(title: string, description: string, people: number) {
        const newProjectObj = new Project(Math.random().toString(), title, description, people, ProjectStatus.Active)

        this.Projects.push(newProjectObj);

        for(let listenerFun of this.listeners) {
            listenerFun(this.Projects.slice());
        }
    }

    static getInstance() {
        if(this.instance) {
            return this.instance;
        }
        this.instance = new ProjectState();

        return this.instance;
    }

    addListener(listenerFun: Listener) {
        this.listeners.push(listenerFun);
    }

}

const projectState = ProjectState.getInstance();


//decorator
function autoBind(_: any, _1: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    const modifiedDescriptor: PropertyDescriptor = {
        configurable: true,
        get() {
            return originalMethod.bind(this)
        }
    }
    return modifiedDescriptor;
}



//Project List class
class ProjectList {
    projectListTemplate: HTMLTemplateElement;
    hostElement: HTMLDivElement;
    sectionElement: HTMLElement;
    assignedProjects: Project[];

    constructor(private type: 'active' | 'finished') {
        this.projectListTemplate = document.querySelector("#project-list")! as HTMLTemplateElement;
        this.hostElement = document.querySelector("#app")! as HTMLDivElement;

        const importSectionNode = document.importNode(this.projectListTemplate.content, true);
        this.sectionElement = importSectionNode.firstElementChild as HTMLElement;
        this.sectionElement.id = `${this.type}-projects`;
        this.assignedProjects = [];
        projectState.addListener((projects: Project[]) => {
            this.assignedProjects = projects;
            console.log('!', this.assignedProjects);
            this.renderProjects();
        })
        this.attachSectionToContainer();
        this.renderContent();
    }

    private renderProjects() {
        const listEl = document.querySelector(`#${this.type}-projects-list`);
        console.log(this.assignedProjects);
        for(let project of this.assignedProjects) {
            const listElItem = document.createElement('li');
            listElItem.textContent = project.title;
            listEl?.appendChild(listElItem);
        }
    }


    private renderContent() {
        const listId = `${this.type}-projects-list`;
        this.sectionElement.querySelector("ul")!.id= listId;
        this.sectionElement.querySelector("h2")!.textContent = this.type.toUpperCase() + " PROJECTS";
    }

    private attachSectionToContainer() {
        this.hostElement.insertAdjacentElement("beforeend", this.sectionElement)
    }
}


//Get Project Input Class
class ProjectInputForm {
    projectInputsTemplate: HTMLTemplateElement;
    hostElement: HTMLDivElement;
    formElement: HTMLFormElement;

    titleInputElement: HTMLInputElement;
    descriptionInputElement: HTMLInputElement;
    peopleInputElement: HTMLInputElement;

    constructor() {
        this.projectInputsTemplate = document.getElementById('project-input')! as HTMLTemplateElement;
        this.hostElement = document.getElementById("app")! as HTMLDivElement;
        
        const importFormNode = document.importNode(this.projectInputsTemplate.content, true);
        this.formElement = importFormNode.firstElementChild as HTMLFormElement;
        this.formElement.id = "user-input";
        this.titleInputElement = this.formElement.querySelector("#title") as HTMLInputElement;
        this.descriptionInputElement = this.formElement.querySelector("#description") as HTMLInputElement;
        this.peopleInputElement = this.formElement.querySelector("#people") as HTMLInputElement;
        this.AddListener();
        this.appendToHostElement();
    }

   
    private appendToHostElement() {
        this.hostElement.insertAdjacentElement('afterbegin',this.formElement);
    }

    //Fetch all entered data
    private fetchAllValues(): [string, string, number] | void {
        const enteredTitle = this.titleInputElement.value;
        const enteredDescription = this.descriptionInputElement.value;
        const enteredPeople = this.peopleInputElement.value;

        const titleValidatable: Validatable = {
            value: enteredTitle,
            required: true
        };

        const descriptionValidatable: Validatable = {
            required: true,
            value: enteredDescription,
            minLength: 5
        };

        const peopleValidatable: Validatable = {
            value: +enteredPeople,
            required: true,
            min: 1
        }

        if(!validate(titleValidatable) || !validate(descriptionValidatable) || !validate(peopleValidatable)) {
            alert("Entered value is not correct. Please check and fix");
            return;
        }

        return [enteredTitle, enteredDescription, +enteredPeople]
    }

    //Clear all inputs
    private clearInputData() {
        this.titleInputElement.value = "";
        this.descriptionInputElement.value = "";
        this.peopleInputElement.value = "";
    }

   @autoBind
    private onFormSubmit(event: Event) {
        event.preventDefault();
        const enteredData = this.fetchAllValues();
        if(Array.isArray(enteredData)) {
            const [title, description, people] = enteredData;
            console.log(title, description, people);
            projectState.addProject(title, description, people);
            this.clearInputData();
        }
    }

    private AddListener() {
        this.formElement.addEventListener("submit", this.onFormSubmit.bind(this))
    }

}

const projectInput = new ProjectInputForm();
const activeProjectList = new ProjectList('active');
const finishedProjectList = new ProjectList("finished");