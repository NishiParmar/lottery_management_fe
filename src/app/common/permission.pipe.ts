import { Pipe, PipeTransform } from "@angular/core";
import { PermissionService } from "../service/permission.service";

@Pipe({ name: 'hasPermission' })
export class HasPermissionPipe implements PipeTransform {
  constructor(private permissionService: PermissionService) {}

  transform(permissionKey: string): boolean {
    return this.permissionService.hasPermission(permissionKey);
  }
}
