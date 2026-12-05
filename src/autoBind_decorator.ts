//decorator
export default function autoBind(_: any, _1: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    const modifiedDescriptor: PropertyDescriptor = {
        configurable: true,
        get() {
            return originalMethod.bind(this)
        }
    }
    return modifiedDescriptor;
}
