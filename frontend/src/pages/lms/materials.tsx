import { Folder, FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Materials() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Study Materials</h1>
          <p className="text-muted-foreground">
            Access course notes and resources.
          </p>
        </div>
        <Button variant="outline">
          <Folder className="mr-2 h-4 w-4" /> Upload New File
        </Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>File Name</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Uploaded By</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* Mock Data */}
            <TableRow>
              <TableCell className="font-medium flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-500" />
                Chapter 1 - Algebra.pdf
              </TableCell>
              <TableCell>Mathematics</TableCell>
              <TableCell>Mr. Benson</TableCell>
              <TableCell className="text-right">
                <Button size="icon" variant="ghost">
                  <Download className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
