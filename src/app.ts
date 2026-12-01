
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

    private onFormSubmit(event: Event) {
        event.preventDefault();
        console.log(this.titleInputElement.value);
    }

    private AddListener() {
        this.formElement.addEventListener("submit", this.onFormSubmit.bind(this))
    }

}

const projectInput = new ProjectInputForm();