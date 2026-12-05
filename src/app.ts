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
            this.clearInputData();
        }
    }

    private AddListener() {
        this.formElement.addEventListener("submit", this.onFormSubmit.bind(this))
    }

}

const projectInput = new ProjectInputForm();