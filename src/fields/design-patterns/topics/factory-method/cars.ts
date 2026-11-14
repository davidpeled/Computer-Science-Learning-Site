export interface Car {
  name(): string;
  drive(): string;
}

export class Sedan implements Car {
  name() {
    return "Sedan";
  }
  drive() {
    return "Quiet and smooth, 5 seats";
  }
}

export class Truck implements Car {
  name() {
    return "Truck";
  }
  drive() {
    return "Heavy and strong, hauls 1 ton";
  }
}

export class SportsCar implements Car {
  name() {
    return "SportsCar";
  }
  drive() {
    return "Fast and loud, 2 seats";
  }
}

/** The creator. order() is the same for every dealership. Only createCar() changes. */
export abstract class Dealership {
  protected abstract createCar(): Car;

  order(): string {
    const car = this.createCar();
    return `${car.name()}: ${car.drive()}`;
  }
}

export class SedanDealership extends Dealership {
  protected createCar(): Car {
    return new Sedan();
  }
}

export class TruckDealership extends Dealership {
  protected createCar(): Car {
    return new Truck();
  }
}

export class SportsDealership extends Dealership {
  protected createCar(): Car {
    return new SportsCar();
  }
}
